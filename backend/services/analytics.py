"""
Analytics Module
Provides analytics capabilities including:
- Attrition prediction using RandomForestClassifier
- Hiring forecasting using LinearRegression
- Pipeline analytics and metrics
"""

import numpy as np
import pandas as pd
from typing import Dict, List, Optional
from datetime import datetime, timedelta
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LinearRegression
from sklearn.preprocessing import StandardScaler
import warnings
warnings.filterwarnings('ignore')


class AttritionPredictor:
    """Predicts attrition risk for candidates/employees"""

    def __init__(self):
        self.model = RandomForestClassifier(n_estimators=100, random_state=42)
        self.scaler = StandardScaler()
        self.is_trained = False
        self.feature_names = [
            'days_in_pipeline',
            'experience_years',
            'skill_count',
            'status_new',
            'status_screening',
            'status_interview',
            'status_offer',
            'match_score'
        ]

    def _prepare_features(self, candidates: List[Dict]) -> np.ndarray:
        """Prepare feature matrix from candidate data"""
        features = []
        for c in candidates:
            # Calculate days in pipeline
            created_at = c.get('createdAt')
            if isinstance(created_at, str):
                created_at = datetime.fromisoformat(created_at.replace('Z', '+00:00'))
            elif isinstance(created_at, datetime):
                pass
            else:
                created_at = datetime.now()

            days_in_pipeline = (datetime.now() - created_at.replace(tzinfo=None)).days if created_at else 0

            # Status one-hot encoding
            status = c.get('status', 'New')
            status_new = 1 if status == 'New' else 0
            status_screening = 1 if status == 'Screening' else 0
            status_interview = 1 if status == 'Interview' else 0
            status_offer = 1 if status in ['Offer', 'Offered'] else 0

            features.append([
                days_in_pipeline,
                c.get('experience', 0),
                len(c.get('skills', [])),
                status_new,
                status_screening,
                status_interview,
                status_offer,
                c.get('matchScore', 50)
            ])

        return np.array(features)

    def train(self, candidates: List[Dict], labels: List[int]):
        """
        Train the attrition model

        Args:
            candidates: List of candidate dictionaries
            labels: List of 0/1 labels (0=stayed, 1=left/rejected)
        """
        if len(candidates) < 10:
            print("Not enough data to train attrition model")
            return

        X = self._prepare_features(candidates)
        y = np.array(labels)

        self.scaler.fit(X)
        X_scaled = self.scaler.transform(X)

        self.model.fit(X_scaled, y)
        self.is_trained = True

    def predict_risk(self, candidate: Dict) -> Dict:
        """
        Predict attrition risk for a single candidate

        Returns:
            Dict with risk level, score, and factors
        """
        # If model not trained, use rule-based prediction
        if not self.is_trained:
            return self._rule_based_prediction(candidate)

        X = self._prepare_features([candidate])
        X_scaled = self.scaler.transform(X)

        # Get probability
        proba = self.model.predict_proba(X_scaled)[0]
        risk_score = proba[1] * 100 if len(proba) > 1 else 50

        # Determine risk level
        if risk_score >= 70:
            risk_level = "High"
        elif risk_score >= 40:
            risk_level = "Medium"
        else:
            risk_level = "Low"

        # Get feature importance for explanation
        factors = self._get_risk_factors(candidate)

        return {
            "riskScore": round(risk_score, 1),
            "riskLevel": risk_level,
            "factors": factors
        }

    def _rule_based_prediction(self, candidate: Dict) -> Dict:
        """Fallback rule-based prediction when model not trained"""
        risk_score = 20
        factors = []

        # Check days in pipeline
        created_at = candidate.get('createdAt')
        if created_at:
            if isinstance(created_at, str):
                try:
                    created_at = datetime.fromisoformat(created_at.replace('Z', '+00:00'))
                except:
                    created_at = datetime.now()
            days = (datetime.now() - created_at.replace(tzinfo=None)).days

            if days > 30:
                risk_score += 40
                factors.append("Long time in pipeline (>30 days)")
            elif days > 14:
                risk_score += 20
                factors.append("Extended pipeline duration (>14 days)")

        # Check status
        status = candidate.get('status', 'New')
        if status == 'New' and candidate.get('createdAt'):
            if days > 7:
                risk_score += 15
                factors.append("Still in 'New' status after 7 days")

        # Check skill count
        skills = candidate.get('skills', [])
        if len(skills) < 3:
            risk_score += 10
            factors.append("Limited skills identified")

        # Determine level
        risk_score = min(100, risk_score)
        if risk_score >= 70:
            risk_level = "High"
        elif risk_score >= 40:
            risk_level = "Medium"
        else:
            risk_level = "Low"

        return {
            "riskScore": risk_score,
            "riskLevel": risk_level,
            "factors": factors
        }

    def _get_risk_factors(self, candidate: Dict) -> List[str]:
        """Get human-readable risk factors"""
        factors = []

        # Days in pipeline
        created_at = candidate.get('createdAt')
        if created_at:
            if isinstance(created_at, str):
                try:
                    created_at = datetime.fromisoformat(created_at.replace('Z', '+00:00'))
                except:
                    created_at = None

            if created_at:
                days = (datetime.now() - created_at.replace(tzinfo=None)).days
                if days > 30:
                    factors.append(f"In pipeline for {days} days (high risk)")
                elif days > 14:
                    factors.append(f"In pipeline for {days} days (moderate)")

        # Status factors
        status = candidate.get('status', 'New')
        if status == 'New':
            factors.append("Still in initial review stage")
        elif status == 'Screening':
            factors.append("In screening stage")

        # Match score
        match_score = candidate.get('matchScore', 50)
        if match_score < 50:
            factors.append(f"Low match score ({match_score}%)")

        return factors if factors else ["No significant risk factors identified"]


class HiringForecaster:
    """Forecasts hiring trends using linear regression"""

    def __init__(self):
        self.model = LinearRegression()
        self.is_trained = False

    def train(self, historical_data: List[Dict]):
        """
        Train the forecasting model

        Args:
            historical_data: List of dicts with 'date' and 'hires' keys
        """
        if len(historical_data) < 4:
            print("Not enough data for forecasting")
            return

        # Prepare data
        dates = []
        hires = []
        for entry in historical_data:
            dates.append(pd.to_datetime(entry['date']).toordinal())
            hires.append(entry['hires'])

        X = np.array(dates).reshape(-1, 1)
        y = np.array(hires)

        self.model.fit(X, y)
        self.is_trained = True

    def forecast(self, periods: int = 3) -> List[Dict]:
        """
        Forecast future hiring

        Args:
            periods: Number of future periods to forecast

        Returns:
            List of forecast dicts with date and predicted hires
        """
        if not self.is_trained:
            return self._default_forecast(periods)

        forecasts = []
        today = datetime.now()

        for i in range(1, periods + 1):
            future_date = today + timedelta(days=30 * i)
            X = np.array([[future_date.toordinal()]])
            predicted = max(0, int(self.model.predict(X)[0]))

            forecasts.append({
                "period": future_date.strftime("%B %Y"),
                "predictedHires": predicted,
                "confidence": "Medium"
            })

        return forecasts

    def _default_forecast(self, periods: int) -> List[Dict]:
        """Default forecast when model not trained"""
        forecasts = []
        today = datetime.now()
        base_hires = 2  # Default assumption

        for i in range(1, periods + 1):
            future_date = today + timedelta(days=30 * i)
            forecasts.append({
                "period": future_date.strftime("%B %Y"),
                "predictedHires": base_hires,
                "confidence": "Low"
            })

        return forecasts


class PipelineAnalytics:
    """Analyzes hiring pipeline metrics"""

    def calculate_metrics(self, candidates: List[Dict], jobs: List[Dict]) -> Dict:
        """Calculate comprehensive pipeline metrics"""
        if not candidates:
            return self._empty_metrics()

        # Status distribution
        status_counts = {}
        for c in candidates:
            status = c.get('status', 'Unknown')
            status_counts[status] = status_counts.get(status, 0) + 1

        # Time to hire
        hired = [c for c in candidates if c.get('status') == 'Hired']
        avg_time_to_hire = 0
        if hired:
            total_days = 0
            for c in hired:
                created_at = c.get('createdAt')
                if created_at:
                    if isinstance(created_at, str):
                        try:
                            created_at = datetime.fromisoformat(created_at.replace('Z', '+00:00'))
                        except:
                            continue
                    days = (datetime.now() - created_at.replace(tzinfo=None)).days
                    total_days += days
            avg_time_to_hire = total_days / len(hired) if hired else 0

        # Conversion rates
        total = len(candidates)
        new_count = status_counts.get('New', 0)
        screening = status_counts.get('Screening', 0)
        interview = status_counts.get('Interview', 0)
        offer = status_counts.get('Offer', 0) + status_counts.get('Offered', 0)
        hired_count = status_counts.get('Hired', 0)
        rejected = status_counts.get('Rejected', 0)

        conversion_rates = {
            "applicationToScreening": round((screening + interview + offer + hired_count) / total * 100, 1) if total else 0,
            "screeningToInterview": round((interview + offer + hired_count) / (screening + interview + offer + hired_count) * 100, 1) if (screening + interview + offer + hired_count) else 0,
            "interviewToOffer": round((offer + hired_count) / (interview + offer + hired_count) * 100, 1) if (interview + offer + hired_count) else 0,
            "offerToHire": round(hired_count / (offer + hired_count) * 100, 1) if (offer + hired_count) else 0,
            "overallHireRate": round(hired_count / total * 100, 1) if total else 0
        }

        # Skills analysis
        all_skills = []
        for c in candidates:
            all_skills.extend(c.get('skills', []))
        skill_counts = {}
        for skill in all_skills:
            skill_counts[skill] = skill_counts.get(skill, 0) + 1
        top_skills = sorted(skill_counts.items(), key=lambda x: x[1], reverse=True)[:10]

        # Experience distribution
        exp_ranges = {"0-2": 0, "3-5": 0, "6-10": 0, "10+": 0}
        for c in candidates:
            exp = c.get('experience', 0)
            if exp <= 2:
                exp_ranges["0-2"] += 1
            elif exp <= 5:
                exp_ranges["3-5"] += 1
            elif exp <= 10:
                exp_ranges["6-10"] += 1
            else:
                exp_ranges["10+"] += 1

        return {
            "totalCandidates": total,
            "totalJobs": len(jobs),
            "activeJobs": len([j for j in jobs if j.get('status') == 'Active']),
            "statusDistribution": status_counts,
            "conversionRates": conversion_rates,
            "avgTimeToHire": round(avg_time_to_hire, 1),
            "topSkills": [{"skill": s, "count": c} for s, c in top_skills],
            "experienceDistribution": exp_ranges,
            "hiredCount": hired_count,
            "rejectedCount": rejected,
            "inProgressCount": new_count + screening + interview + offer
        }

    def _empty_metrics(self) -> Dict:
        return {
            "totalCandidates": 0,
            "totalJobs": 0,
            "activeJobs": 0,
            "statusDistribution": {},
            "conversionRates": {
                "applicationToScreening": 0,
                "screeningToInterview": 0,
                "interviewToOffer": 0,
                "offerToHire": 0,
                "overallHireRate": 0
            },
            "avgTimeToHire": 0,
            "topSkills": [],
            "experienceDistribution": {"0-2": 0, "3-5": 0, "6-10": 0, "10+": 0},
            "hiredCount": 0,
            "rejectedCount": 0,
            "inProgressCount": 0
        }


# Singleton instances
attrition_predictor = AttritionPredictor()
hiring_forecaster = HiringForecaster()
pipeline_analytics = PipelineAnalytics()


def predict_attrition(candidate: Dict) -> Dict:
    """Predict attrition risk for a candidate"""
    return attrition_predictor.predict_risk(candidate)


def get_attrition_risks(candidates: List[Dict]) -> List[Dict]:
    """Get attrition risks for all candidates"""
    results = []
    for c in candidates:
        risk = attrition_predictor.predict_risk(c)
        results.append({
            "candidateId": c.get('id'),
            "candidateName": c.get('name', 'Unknown'),
            "status": c.get('status', 'Unknown'),
            **risk
        })
    return sorted(results, key=lambda x: x['riskScore'], reverse=True)


def forecast_hiring(periods: int = 3) -> List[Dict]:
    """Forecast future hiring"""
    return hiring_forecaster.forecast(periods)


def get_pipeline_metrics(candidates: List[Dict], jobs: List[Dict]) -> Dict:
    """Get comprehensive pipeline metrics"""
    return pipeline_analytics.calculate_metrics(candidates, jobs)


if __name__ == "__main__":
    # Test the analytics module
    test_candidates = [
        {"id": 1, "name": "John Doe", "status": "Interview", "experience": 5, "skills": ["Python", "React"], "createdAt": "2024-01-10"},
        {"id": 2, "name": "Jane Smith", "status": "New", "experience": 3, "skills": ["JavaScript"], "createdAt": "2024-01-01"},
        {"id": 3, "name": "Bob Wilson", "status": "Hired", "experience": 7, "skills": ["Python", "AWS", "Docker"], "createdAt": "2023-12-15"},
    ]

    test_jobs = [
        {"id": 1, "title": "Senior Engineer", "status": "Active"},
        {"id": 2, "title": "Product Manager", "status": "Active"},
    ]

    print("Attrition Risks:")
    risks = get_attrition_risks(test_candidates)
    for r in risks:
        print(f"  {r['candidateName']}: {r['riskLevel']} ({r['riskScore']}%)")

    print("\nHiring Forecast:")
    forecasts = forecast_hiring(3)
    for f in forecasts:
        print(f"  {f['period']}: {f['predictedHires']} hires (confidence: {f['confidence']})")

    print("\nPipeline Metrics:")
    metrics = get_pipeline_metrics(test_candidates, test_jobs)
    print(f"  Total Candidates: {metrics['totalCandidates']}")
    print(f"  Status Distribution: {metrics['statusDistribution']}")
    print(f"  Conversion Rates: {metrics['conversionRates']}")
