import os
import random
import numpy as np
import pandas as pd

def generate_welfare_dataset(num_records: int = 25000, seed: int = 42) -> pd.DataFrame:
    """
    Generates a realistic, deterministic civic-tech synthetic dataset for welfare decision auditing.
    Contains realistic administrative signals, non-discriminatory correlations, and controlled
    village-level disparity patterns designed for statistical audit and SHAP explainability.
    """
    np.random.seed(seed)
    random.seed(seed)

    districts_and_villages = {
        "Thoothukudi": {
            "Kovilpatti Block": ["Kovilpatti North", "Kovilpatti South", "Ilayarasanendal", "Kayathar"],
            "Ottapidaram Block": ["Ottapidaram Central", "Pasuvanthanai", "Pudhukottai", "Eppodumvendran"],
            "Tiruchendur Block": ["Tiruchendur East", "Kulasekharapatnam", "Paramankurichi", "Kayalpattinam"]
        },
        "Madurai": {
            "Melur Block": ["Melur South", "Melur North", "Kottampatti", "Vellalur"],
            "Usilampatti Block": ["Usilampatti Central", "Sedapatti", "Chellampatti", "Valandur"],
            "Vadipatti Block": ["Vadipatti East", "Alanganallur", "Palamedu", "Sholavandan"]
        },
        "Tirunelveli": {
            "Alangulam Block": ["Alangulam East", "Alangulam West", "Netur", "Maruthamputhur"],
            "Ambasamudram Block": ["Ambasamudram North", "Kallidaikurichi", "Vikramasingapuram", "Manimuthar"],
            "Cheranmahadevi Block": ["Cheranmahadevi", "Pathamadai", "Mukkoor", "Veeravanallur"]
        },
        "Coimbatore": {
            "Pollachi Block": ["Pollachi Rural", "Anaimalai", "Kinathukadavu", "Negamam"],
            "Sulur Block": ["Sulur Central", "Irugur", "Somanur", "Sultanpet"],
            "Annur Block": ["Vellalore West", "Annur East", "Karumathampatti", "Kaniyur"]
        }
    }

    villages_list = []
    village_metadata = {}
    for dist, blocks in districts_and_villages.items():
        for blk, v_list in blocks.items():
            for v in v_list:
                villages_list.append(v)
                # Specific villages with structural infrastructure hurdles (distance, documentation friction)
                is_high_friction = v in ["Kovilpatti North", "Melur South", "Alangulam East", "Vellalore West"]
                is_moderate_friction = v in ["Kayathar", "Sedapatti", "Netur", "Sultanpet"]
                village_metadata[v] = {
                    "district": dist,
                    "block": blk,
                    "base_distance": 32.0 if is_high_friction else (20.0 if is_moderate_friction else 8.0),
                    "base_doc_friction": 0.22 if is_high_friction else (0.10 if is_moderate_friction else 0.0),
                    "friction_tier": "HIGH" if is_high_friction else ("MODERATE" if is_moderate_friction else "NORMAL")
                }

    officers = [
        "Officer A. Sharma (Desk 1)", "Officer R. Murugan (Desk 2)", 
        "Officer K. Selvi (Desk 3)", "Officer P. Sundaram (Desk 4)", 
        "Officer D. Kumar (Desk 5)", "Officer M. Lakshmi (Desk 6)"
    ]

    schemes = [
        "Rural Housing Support Scheme",
        "Senior Citizen Pension Aid",
        "Smallholder Crop Insurance Subsidy",
        "National Food Security Card (BPL)",
        "Girl Child Higher Education Grant"
    ]

    employment_types = ["Daily Wage Agricultural", "Unemployed", "Self-Employed / Artisan", "Informal Salaried"]
    education_types = ["Illiterate", "Primary School", "Secondary School", "Higher Secondary", "Graduate / Diploma"]
    digital_literacy_types = ["None", "Basic", "Moderate", "Advanced"]
    housing_types = ["Kutcha (Thatch/Mud)", "Semi-Pucca (Asbestos/Brick)", "Pucca (Concrete)"]
    months = [f"2025-{m:02d}" for m in range(1, 13)] + [f"2026-{m:02d}" for m in range(1, 4)]

    data = []

    # Target: 25,000 records
    for i in range(1, num_records + 1):
        app_id = f"WL-2026-{i:06d}"
        
        # Select village
        village = random.choice(villages_list)
        v_meta = village_metadata[village]
        district = v_meta["district"]
        block = v_meta["block"]

        # Demographics
        gender = np.random.choice(["Female", "Male", "Other"], p=[0.52, 0.46, 0.02])
        age = int(np.random.triangular(18, 42, 85))
        family_size = int(np.clip(np.random.normal(4.2, 1.6), 1, 11))
        
        # Socio-economic
        employment = random.choice(employment_types)
        education = np.random.choice(education_types, p=[0.25, 0.35, 0.22, 0.12, 0.06])
        housing = np.random.choice(housing_types, p=[0.48, 0.38, 0.14])
        disability = bool(np.random.choice([True, False], p=[0.08, 0.92]))
        
        # Income in INR (annual)
        base_income = np.random.exponential(scale=65000) + 24000
        if employment == "Daily Wage Agricultural":
            income = float(np.clip(base_income * 0.8, 18000, 160000))
        elif employment == "Unemployed":
            income = float(np.clip(base_income * 0.4, 12000, 75000))
        elif employment == "Self-Employed / Artisan":
            income = float(np.clip(base_income * 1.2, 35000, 220000))
        else:
            income = float(np.clip(base_income * 1.5, 45000, 280000))

        land = float(np.round(max(0.0, np.random.exponential(scale=1.1) - 0.4), 2))
        bank_account = bool(np.random.choice([True, False], p=[0.94, 0.06]))
        aadhaar_verified = bool(np.random.choice([True, False], p=[0.96, 0.04]))

        # Scheme
        if age >= 60 and random.random() < 0.6:
            scheme = "Senior Citizen Pension Aid"
        elif "Girl Child" in random.choice(schemes) and gender == "Female" and age <= 35:
            scheme = "Girl Child Higher Education Grant"
        else:
            scheme = random.choice(schemes)

        # Geographic & friction factors
        distance = float(np.round(max(1.0, np.random.normal(v_meta["base_distance"], 5.0)), 1))
        delay_days = int(np.clip(np.random.exponential(scale=12) + (distance * 0.4), 0, 90))
        
        digital_lit = np.random.choice(
            digital_literacy_types, 
            p=[0.45, 0.35, 0.15, 0.05] if v_meta["friction_tier"] == "HIGH" else [0.25, 0.45, 0.22, 0.08]
        )

        # Document completeness (influenced by village friction, distance, digital literacy, and random noise)
        doc_penalty = v_meta["base_doc_friction"] + (distance * 0.003)
        if digital_lit == "None":
            doc_penalty += 0.10
        elif digital_lit == "Advanced":
            doc_penalty -= 0.08
        
        doc_comp = float(np.clip(np.random.beta(7, 2) - doc_penalty + np.random.normal(0, 0.05), 0.15, 1.0))
        doc_comp = float(np.round(doc_comp, 2))

        prev_benefit = bool(np.random.choice([True, False], p=[0.35, 0.65]))
        prev_rejection = bool(np.random.choice([True, False], p=[0.24, 0.76]))
        
        officer = random.choice(officers)
        app_month = random.choice(months)

        # Realistic Ground Truth Decision Simulation Engine
        # Log-odds of rejection based on objective criteria + structural friction proxies
        log_odds = -1.2 # Baseline intercept (~30% base rejection)

        # Strong criteria weights
        log_odds += (1.0 - doc_comp) * 3.8 # Low document completeness strongly drives rejection
        if not bank_account: log_odds += 2.5 # Mandatory requirement
        if not aadhaar_verified: log_odds += 2.8 # Identity match requirement
        if income > 180000 and scheme in ["Rural Housing Support Scheme", "National Food Security Card (BPL)"]:
            log_odds += 2.4 # Income over BPL cut-off
        elif income > 120000:
            log_odds += 0.8
        
        if prev_rejection: log_odds += 0.95
        if delay_days > 45: log_odds += 0.65
        if distance > 25: log_odds += 0.50 # Office visit/physical document verification friction
        if land > 4.5 and scheme == "Smallholder Crop Insurance Subsidy": log_odds += 1.6 # Landholding limit
        if housing == "Pucca (Concrete)" and scheme == "Rural Housing Support Scheme": log_odds += 1.8 # Ineligible for housing aid

        # Minor mitigations
        if disability: log_odds -= 0.45
        if prev_benefit: log_odds -= 0.30
        if family_size >= 6: log_odds -= 0.25 # Higher dependency need

        # Random administrative noise
        log_odds += np.random.normal(0, 0.40)

        prob_reject = 1.0 / (1.0 + np.exp(-log_odds))
        prob_reject = float(np.clip(prob_reject, 0.01, 0.99))
        prob_reject = float(np.round(prob_reject, 4))

        decision = "REJECTED" if prob_reject >= 0.50 else "APPROVED"
        
        # Risk classification
        if v_meta["friction_tier"] == "HIGH" and prob_reject >= 0.65:
            risk_flag = "HIGH_DISPARITY"
        elif 0.45 <= prob_reject <= 0.55:
            risk_flag = "LOW_CONFIDENCE"
        elif not bank_account or not aadhaar_verified:
            risk_flag = "DATA_ANOMALY"
        else:
            risk_flag = "NORMAL"

        data.append({
            "application_id": app_id,
            "applicant_age": age,
            "gender": gender,
            "income": round(income, 2),
            "family_size": family_size,
            "employment_status": employment,
            "education_level": education,
            "disability_status": disability,
            "land_ownership": land,
            "housing_type": housing,
            "bank_account": bank_account,
            "aadhaar_verified": aadhaar_verified,
            "document_completeness": doc_comp,
            "previous_benefit": prev_benefit,
            "scheme_type": scheme,
            "application_delay_days": delay_days,
            "village": village,
            "district": district,
            "block": block,
            "distance_to_office": distance,
            "digital_literacy": digital_lit,
            "previous_rejection": prev_rejection,
            "processing_officer": officer,
            "application_month": app_month,
            "decision": decision,
            "decision_score": prob_reject,
            "risk_flag": risk_flag
        })

    df = pd.DataFrame(data)

    # Guarantee the flagship demo case: WL-2026-004281
    demo_idx = 4280 # 0-indexed for 4281
    if demo_idx < len(df):
        df.loc[demo_idx, "application_id"] = "WL-2026-004281"
        df.loc[demo_idx, "applicant_age"] = 44
        df.loc[demo_idx, "gender"] = "Female"
        df.loc[demo_idx, "income"] = 142000.00
        df.loc[demo_idx, "family_size"] = 4
        df.loc[demo_idx, "employment_status"] = "Daily Wage Agricultural"
        df.loc[demo_idx, "education_level"] = "Primary School"
        df.loc[demo_idx, "disability_status"] = False
        df.loc[demo_idx, "land_ownership"] = 0.5
        df.loc[demo_idx, "housing_type"] = "Kutcha (Thatch/Mud)"
        df.loc[demo_idx, "bank_account"] = True
        df.loc[demo_idx, "aadhaar_verified"] = True
        df.loc[demo_idx, "document_completeness"] = 0.62
        df.loc[demo_idx, "previous_benefit"] = False
        df.loc[demo_idx, "scheme_type"] = "Rural Housing Support Scheme"
        df.loc[demo_idx, "application_delay_days"] = 28
        df.loc[demo_idx, "village"] = "Kovilpatti North"
        df.loc[demo_idx, "district"] = "Thoothukudi"
        df.loc[demo_idx, "block"] = "Kovilpatti Block"
        df.loc[demo_idx, "distance_to_office"] = 34.5
        df.loc[demo_idx, "digital_literacy"] = "Basic"
        df.loc[demo_idx, "previous_rejection"] = True
        df.loc[demo_idx, "processing_officer"] = "Officer R. Murugan (Desk 2)"
        df.loc[demo_idx, "application_month"] = "2026-01"
        df.loc[demo_idx, "decision"] = "REJECTED"
        df.loc[demo_idx, "decision_score"] = 0.82
        df.loc[demo_idx, "risk_flag"] = "HIGH_DISPARITY"

    return df

if __name__ == "__main__":
    out_dir = os.path.dirname(os.path.abspath(__file__))
    csv_path = os.path.join(out_dir, "synthetic_welfare_dataset.csv")
    print(f"Generating 25,000 synthetic records with seed 42...")
    df = generate_welfare_dataset(num_records=25000, seed=42)
    df.to_csv(csv_path, index=False)
    print(f"Dataset saved successfully to: {csv_path}")
    print(f"Total records: {len(df)}")
    print(f"Rejection rate: {(df['decision'] == 'REJECTED').mean():.2%}")
    print("\nVillage rejection rate summary (Sample):")
    v_stats = df.groupby('village')['decision'].apply(lambda x: (x == 'REJECTED').mean()).sort_values(ascending=False)
    print(v_stats.head(8))
