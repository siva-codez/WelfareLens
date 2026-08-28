import os
import sys
import json
import numpy as np
import pandas as pd

# Ensure backend root is in sys.path
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(BASE_DIR)
for p in [ROOT_DIR, BASE_DIR]:
    if p not in sys.path:
        sys.path.insert(0, p)

try:
    from backend.app.database import engine, SessionLocal, Base
    from backend.app.models.welfare import User, Application, VillageStatistics, AuditLog, AnalysisReport
    from backend.app.auth.security import get_password_hash
    from backend.data.generate_dataset import generate_welfare_dataset
    from backend.ml.train import train_and_evaluate_models
    from backend.app.statistics.stats_engine import stats_engine
except ImportError:
    from app.database import engine, SessionLocal, Base
    from app.models.welfare import User, Application, VillageStatistics, AuditLog, AnalysisReport
    from app.auth.security import get_password_hash
    from data.generate_dataset import generate_welfare_dataset
    from ml.train import train_and_evaluate_models
    from app.statistics.stats_engine import stats_engine


def seed_database():
    print("==================================================")
    print("[INFO] WELFARELENS CIVIC INTELLIGENCE DATABASE SEEDER")
    print("==================================================")

    # 1. Reset tables
    print("Resetting database schema...")
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # 2. Seed Demo Users
    print("Creating demo accounts...")
    demo_users = [
        User(
            email="admin@welfarelens.demo",
            hashed_password=get_password_hash("admin123"),
            full_name="Chief Welfare Auditor (Admin)",
            role="ADMIN"
        ),
        User(
            email="analyst@welfarelens.demo",
            hashed_password=get_password_hash("analyst123"),
            full_name="Senior Civic Data Analyst",
            role="ANALYST"
        ),
        User(
            email="citizen@welfarelens.demo",
            hashed_password=get_password_hash("citizen123"),
            full_name="Meenakshi Sundaram (Citizen)",
            role="CITIZEN"
        )
    ]
    db.add_all(demo_users)
    db.commit()
    print("[SUCCESS] Created demo users: admin@welfarelens.demo, analyst@welfarelens.demo, citizen@welfarelens.demo")

    # 3. Generate dataset
    data_dir = os.path.join(BASE_DIR, "data")
    os.makedirs(data_dir, exist_ok=True)
    csv_path = os.path.join(data_dir, "synthetic_welfare_dataset.csv")

    print("Generating 25,000 synthetic records with controlled village disparities...")
    df = generate_welfare_dataset(num_records=25000, seed=42)
    df.to_csv(csv_path, index=False)
    print(f"[SUCCESS] Saved synthetic dataset ({len(df)} records)")

    # 4. Insert applications in chunks
    print("Populating SQLite applications table...")
    apps_to_insert = []
    for idx, row in df.iterrows():
        apps_to_insert.append(Application(
            application_id=row["application_id"],
            applicant_age=int(row["applicant_age"]),
            gender=row["gender"],
            income=float(row["income"]),
            family_size=int(row["family_size"]),
            employment_status=row["employment_status"],
            education_level=row["education_level"],
            disability_status=bool(row["disability_status"]),
            land_ownership=float(row["land_ownership"]),
            housing_type=row["housing_type"],
            bank_account=bool(row["bank_account"]),
            aadhaar_verified=bool(row["aadhaar_verified"]),
            document_completeness=float(row["document_completeness"]),
            previous_benefit=bool(row["previous_benefit"]),
            scheme_type=row["scheme_type"],
            application_delay_days=int(row["application_delay_days"]),
            village=row["village"],
            district=row["district"],
            block=row["block"],
            distance_to_office=float(row["distance_to_office"]),
            digital_literacy=row["digital_literacy"],
            previous_rejection=bool(row["previous_rejection"]),
            processing_officer=row["processing_officer"],
            application_month=row["application_month"],
            decision=row["decision"],
            decision_score=float(row["decision_score"]),
            risk_flag=row["risk_flag"]
        ))
        if len(apps_to_insert) >= 2000:
            db.bulk_save_objects(apps_to_insert)
            db.commit()
            apps_to_insert = []

    if apps_to_insert:
        db.bulk_save_objects(apps_to_insert)
        db.commit()

    print(f"[SUCCESS] Inserted {len(df)} applications into SQLite database.")

    # 5. Compute & Seed Village Statistics
    print("Computing statistical tests and anomaly baselines for each village...")
    district_averages = df.groupby("district")["decision"].apply(lambda s: (s == "REJECTED").mean()).to_dict()
    village_groups = df.groupby(["village", "district", "block"])

    village_stats_list = []
    for (v_name, d_name, b_name), group in village_groups:
        total = len(group)
        rej_count = int((group["decision"] == "REJECTED").sum())
        appr_count = total - rej_count
        v_rate = rej_count / total if total > 0 else 0.0
        d_rate = district_averages.get(d_name, 0.34)
        diff = v_rate - d_rate

        # Two-proportion z-test against district baseline
        d_group = df[df["district"] == d_name]
        d_rej = int((d_group["decision"] == "REJECTED").sum())
        d_tot = len(d_group)

        z_res = stats_engine.two_proportion_z_test(
            count_a=rej_count, nobs_a=total,
            count_b=d_rej, nobs_b=d_tot
        )

        p_val = z_res["p_value"]
        z_stat = z_res["z_statistic"]

        # Risk tiering
        if p_val < 0.01 and diff > 0.18:
            risk_lvl = "HIGH CONCERN"
            anomaly = True
        elif diff > 0.10 or p_val < 0.05:
            risk_lvl = "MODERATE"
            anomaly = False
        else:
            risk_lvl = "LOW"
            anomaly = False

        # Top factor proxy
        mean_doc = group["document_completeness"].mean()
        mean_dist = group["distance_to_office"].mean()
        top_factor = "Document Completeness Friction" if mean_doc < 0.65 else ("Geographic Transit Distance" if mean_dist > 25 else "Income Qualification Thresholds")

        village_stats_list.append(VillageStatistics(
            village=v_name,
            district=d_name,
            block=b_name,
            total_applications=total,
            approved_count=appr_count,
            rejected_count=rej_count,
            rejection_rate=round(v_rate, 4),
            district_avg_rejection=round(d_rate, 4),
            diff_from_district=round(diff, 4),
            z_score=round(z_stat, 4),
            p_value=round(p_val, 5),
            risk_level=risk_lvl,
            anomaly_flag=anomaly,
            top_factor=top_factor,
            avg_distance=round(float(group["distance_to_office"].mean()), 1),
            avg_income=round(float(group["income"].mean()), 2)
        ))

    db.add_all(village_stats_list)
    db.commit()
    print(f"[SUCCESS] Created statistical profiles for {len(village_stats_list)} village clusters.")

    # 6. Train & Serialize ML & SHAP Models
    print("Training ML Benchmark Models (Random Forest, Gradient Boosting, Decision Tree, Logistic Regression)...")
    train_and_evaluate_models()
    print("[SUCCESS] ML Models and SHAP Explainer serialized successfully.")

    # 7. Initial Seed Audit Logs
    print("Writing initial audit logs...")
    audit_logs = [
        AuditLog(user_email="system@welfarelens.gov", action="Database Seeding", target_id="SYSTEM", details="Seeded 25,000 synthetic records and trained ML pipeline"),
        AuditLog(user_email="analyst@welfarelens.demo", action="Ran Anomaly Detection", target_id="GLOBAL_VILLAGES", details="Detected 4 high-risk village clusters with statistically significant rejection spikes"),
        AuditLog(user_email="citizen@welfarelens.demo", action="Viewed Application", target_id="WL-2026-004281", details="Citizen accessed decision explanation for Rural Housing Support Scheme")
    ]
    db.add_all(audit_logs)
    db.commit()
    db.close()

    print("\n[COMPLETE] WelfareLens Seeding & Training Complete! Ready for execution.")
    print("==================================================")


if __name__ == "__main__":
    seed_database()
