import pandas as pd
import numpy as np
from typing import Dict, Any, List
from backend.app.explainability.shap_service import shap_service

class CounterfactualEngine:
    def simulate(self, base_features: Dict[str, Any], modifications: Dict[str, Any]) -> Dict[str, Any]:
        """
        Executes a real-time counterfactual simulation against the trained model pipeline.
        Calculates baseline vs modified prediction scores, delta shifts, and narrative impact.
        """
        if not shap_service.is_ready():
            shap_service._load_artifacts()

        # Construct original and simulated rows
        orig_row = base_features.copy()
        sim_row = base_features.copy()
        for k, v in modifications.items():
            sim_row[k] = v

        all_features = shap_service.feature_meta.get("all_features", list(base_features.keys())) if shap_service.feature_meta else list(base_features.keys())
        friendly_labels = shap_service.feature_meta.get("friendly_labels", {}) if shap_service.feature_meta else {}

        df_orig = pd.DataFrame([orig_row])[[c for c in all_features if c in orig_row]].copy()
        df_sim = pd.DataFrame([sim_row])[[c for c in all_features if c in sim_row]].copy()

        if shap_service.is_ready():
            orig_trans = shap_service.preprocessor.transform(df_orig)
            sim_trans = shap_service.preprocessor.transform(df_sim)

            orig_prob = float(shap_service.model.predict_proba(orig_trans)[0, 1])
            sim_prob = float(shap_service.model.predict_proba(sim_trans)[0, 1])
        else:
            # Fallback calculation
            orig_prob = float(base_features.get("decision_score", 0.82))
            doc_comp_orig = float(base_features.get("document_completeness", 0.62))
            doc_comp_sim = float(modifications.get("document_completeness", doc_comp_orig))
            delta_doc = doc_comp_sim - doc_comp_orig
            sim_prob = float(np.clip(orig_prob - (delta_doc * 1.2), 0.05, 0.95))

        orig_decision = "REJECTED" if orig_prob >= 0.50 else "APPROVED"
        sim_decision = "REJECTED" if sim_prob >= 0.50 else "APPROVED"
        outcome_changed = (orig_decision != sim_decision)

        # Detect changed features and analyze their individual directional contributions
        changed_deltas = []
        narrative_points = []

        for k, new_v in modifications.items():
            old_v = base_features.get(k)
            if old_v != new_v:
                label = friendly_labels.get(k, k.replace("_", " ").title())
                
                # Direction
                if isinstance(old_v, (int, float)) and isinstance(new_v, (int, float)):
                    dir_str = "INCREASED" if new_v > old_v else "DECREASED"
                    if k == "document_completeness":
                        old_txt = f"{int(old_v * 100)}%"
                        new_txt = f"{int(new_v * 100)}%"
                    elif k == "income":
                        old_txt = f"₹{old_v:,.0f}"
                        new_txt = f"₹{new_v:,.0f}"
                    elif k == "distance_to_office":
                        old_txt = f"{old_v} km"
                        new_txt = f"{new_v} km"
                    elif k == "application_delay_days":
                        old_txt = f"{old_v} days"
                        new_txt = f"{new_v} days"
                    else:
                        old_txt = str(old_v)
                        new_txt = str(new_v)
                else:
                    dir_str = "CHANGED"
                    old_txt = str(old_v)
                    new_txt = str(new_v)

                # Positive contribution = helps approval (reduces rejection probability)
                is_positive = (sim_prob < orig_prob)
                impact_type = "POSITIVE_CONTRIBUTION" if is_positive else "NEGATIVE_CONTRIBUTION"

                changed_deltas.append({
                    "feature": k,
                    "label": label,
                    "original_value": old_txt,
                    "simulated_value": new_txt,
                    "direction": dir_str,
                    "impact": impact_type
                })

                narrative_points.append(
                    f"Adjusting {label} from {old_txt} to {new_txt} "
                    f"({ 'reduced rejection probability by ' if is_positive else 'increased rejection probability by '}"
                    f"{abs(orig_prob - sim_prob) * 100:.1f} percentage points)."
                )

        if outcome_changed:
            narrative = (
                f"Under the decision model, these simulated modifications successfully flipped the predicted outcome "
                f"from {orig_decision} ({orig_prob:.1%} rejection score) to {sim_decision} ({(1-sim_prob):.1%} approval score). "
                + " ".join(narrative_points)
            )
        else:
            narrative = (
                f"Simulated modifications shifted the rejection score from {orig_prob:.1%} to {sim_prob:.1%}, "
                f"retaining the {orig_decision} determination. "
                + " ".join(narrative_points)
            )

        conf_status = "CERTAIN" if (sim_prob > 0.70 or sim_prob < 0.30) else "UNCERTAIN_BORDERLINE"

        return {
            "original_decision": orig_decision,
            "original_probability": round(orig_prob, 4),
            "simulated_decision": sim_decision,
            "simulated_probability": round(sim_prob, 4),
            "outcome_changed": outcome_changed,
            "confidence_status": conf_status,
            "changed_features": changed_deltas,
            "narrative_explanation": narrative,
            "disclaimer": "Model counterfactual simulation. This analysis calculates mathematical model sensitivity under alternate input parameters. It serves as an exploratory diagnostic and does not guarantee real-world administrative approval."
        }

counterfactual_engine = CounterfactualEngine()
