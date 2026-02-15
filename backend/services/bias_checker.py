"""
Bias Checker Module
Detects potentially biased language in job descriptions and resumes
- Pattern matching for biased terms (age, gender, disability, etc.)
- Returns flagged terms, categories, and neutral alternatives
- Calculates bias score and approval status
"""

import re
from typing import Dict, List, Tuple


# Bias patterns with categories and neutral alternatives
BIAS_PATTERNS = {
    "age": {
        "patterns": [
            (r'\byoung\b', "young", "energetic"),
            (r'\brecent graduate\b', "recent graduate", "entry-level candidate"),
            (r'\bdigital native\b', "digital native", "tech-savvy professional"),
            (r'\bmature\b', "mature", "experienced"),
            (r'\bsenior citizen\b', "senior citizen", "experienced professional"),
            (r'\byouthful\b', "youthful", "dynamic"),
            (r'\bage \d+', "age specification", "experience level"),
            (r'\bunder \d+ years old\b', "age limit", "open to all candidates"),
            (r'\bover \d+ years old\b', "age limit", "open to all candidates"),
            (r'\bfresh out of college\b', "fresh out of college", "entry-level"),
            (r'\bold school\b', "old school", "traditional approach"),
        ],
        "weight": 1.5
    },
    "gender": {
        "patterns": [
            (r'\bhe/she\b', "he/she", "they"),
            (r'\bhe or she\b', "he or she", "they"),
            (r'\bhis/her\b', "his/her", "their"),
            (r'\bmanpower\b', "manpower", "workforce"),
            (r'\bsalesman\b', "salesman", "salesperson"),
            (r'\bchairman\b', "chairman", "chairperson"),
            (r'\bstewardess\b', "stewardess", "flight attendant"),
            (r'\bwaiter\b', "waiter", "server"),
            (r'\bwaitress\b', "waitress", "server"),
            (r'\bpoliceman\b', "policeman", "police officer"),
            (r'\bfireman\b', "fireman", "firefighter"),
            (r'\bninja\b', "ninja", "expert"),
            (r'\brockstar\b', "rockstar", "high performer"),
            (r'\bguru\b', "guru", "expert"),
            (r'\bhacker\b', "hacker", "developer"),
            (r'\bdominant\b', "dominant", "leading"),
            (r'\baggressive\b', "aggressive", "ambitious"),
        ],
        "weight": 1.8
    },
    "disability": {
        "patterns": [
            (r'\bable-bodied\b', "able-bodied", "candidates of all abilities"),
            (r'\bphysically fit\b', "physically fit", "capable of performing duties"),
            (r'\bhealthy\b', "healthy", "able to perform job functions"),
            (r'\bwalk\b', "walk", "move/travel"),
            (r'\bstand for long periods\b', "stand for long periods", "work extended shifts"),
            (r'\bhear\b', "hear", "communicate"),
            (r'\bsee\b', "see", "review/identify"),
            (r'\bnormal\b', "normal", "typical"),
        ],
        "weight": 1.6
    },
    "race_ethnicity": {
        "patterns": [
            (r'\bnative english\b', "native English", "fluent in English"),
            (r'\bforeign\b', "foreign", "international"),
            (r'\bexotic\b', "exotic", "unique"),
            (r'\burban\b', "urban", "city-based"),
            (r'\bghetto\b', "ghetto", "underserved community"),
            (r'\bclean-cut\b', "clean-cut", "professional appearance"),
            (r'\bculture fit\b', "culture fit", "values alignment"),
        ],
        "weight": 2.0
    },
    "religion": {
        "patterns": [
            (r'\bchristian values\b', "Christian values", "ethical values"),
            (r'\bfaith-based\b', "faith-based", "values-driven"),
            (r'\bsunday availability\b', "Sunday availability", "weekend availability"),
            (r'\breligious\b', "religious", "personal beliefs"),
        ],
        "weight": 1.5
    },
    "family_status": {
        "patterns": [
            (r'\bfamily-friendly\b', "family-friendly", "flexible work environment"),
            (r'\bno children\b', "no children", "open to all candidates"),
            (r'\bsingle\b', "single", "available"),
            (r'\bmarried\b', "married", "relationship status"),
            (r'\bchildless\b', "childless", "open to all candidates"),
        ],
        "weight": 1.4
    },
    "nationality": {
        "patterns": [
            (r'\bcitizen only\b', "citizen only", "authorized to work"),
            (r'\bamerican\b', "American", "based in the US"),
            (r'\bforeigner\b', "foreigner", "international candidate"),
        ],
        "weight": 1.3
    }
}


class BiasChecker:
    """Checks text for potentially biased language"""

    def __init__(self):
        self.patterns = BIAS_PATTERNS
        self.bias_threshold = 3.0  # Score above this is considered biased

    def check_text(self, text: str) -> Dict:
        """
        Analyze text for bias

        Args:
            text: The text to analyze (job description, resume, etc.)

        Returns:
            Dict containing bias analysis results
        """
        if not text:
            return {
                "approved": True,
                "biasScore": 0,
                "totalFlags": 0,
                "categories": {},
                "flaggedTerms": [],
                "suggestions": [],
                "summary": "No text provided"
            }

        text_lower = text.lower()
        flagged_terms = []
        suggestions = []
        category_counts = {}
        total_weight = 0

        for category, data in self.patterns.items():
            category_flags = []
            for pattern, term, alternative in data["patterns"]:
                matches = re.findall(pattern, text_lower, re.IGNORECASE)
                if matches:
                    for match in matches:
                        flag = {
                            "term": match,
                            "category": category,
                            "suggestion": alternative,
                            "severity": "medium" if data["weight"] < 1.5 else "high"
                        }
                        flagged_terms.append(flag)
                        category_flags.append(match)

                        suggestion = {
                            "original": match,
                            "replacement": alternative,
                            "category": category
                        }
                        if suggestion not in suggestions:
                            suggestions.append(suggestion)

                        total_weight += data["weight"]

            if category_flags:
                category_counts[category] = len(category_flags)

        # Calculate bias score (0-100)
        bias_score = min(100, (total_weight / len(text.split()) * 100) * 10)

        # Determine if approved
        approved = bias_score < self.bias_threshold and len(flagged_terms) < 5

        # Generate summary
        if not flagged_terms:
            summary = "No biased language detected. The text appears to be inclusive."
        elif len(flagged_terms) <= 2:
            summary = f"Minor bias detected. {len(flagged_terms)} term(s) could be made more inclusive."
        elif len(flagged_terms) <= 5:
            summary = f"Moderate bias detected. {len(flagged_terms)} terms should be reviewed for inclusivity."
        else:
            summary = f"Significant bias detected. {len(flagged_terms)} terms need to be revised for inclusive language."

        return {
            "approved": approved,
            "biasScore": round(bias_score, 2),
            "totalFlags": len(flagged_terms),
            "categories": category_counts,
            "flaggedTerms": flagged_terms,
            "suggestions": suggestions,
            "summary": summary
        }

    def get_inclusive_alternatives(self, text: str) -> str:
        """
        Return the text with biased terms replaced by inclusive alternatives
        """
        result = text
        for category, data in self.patterns.items():
            for pattern, term, alternative in data["patterns"]:
                result = re.sub(pattern, alternative, result, flags=re.IGNORECASE)
        return result


# Singleton instance
bias_checker = BiasChecker()


def check_bias(text: str) -> Dict:
    """Convenience function to check for bias"""
    return bias_checker.check_text(text)


def get_inclusive_text(text: str) -> str:
    """Convenience function to get inclusive version of text"""
    return bias_checker.get_inclusive_alternatives(text)


if __name__ == "__main__":
    # Test the bias checker
    test_text = """
    We are looking for a young, aggressive rockstar developer to join our team.
    The ideal candidate should be a digital native with ninja-level coding skills.
    He should be able to work long hours and be physically fit.
    Native English speakers only. Must be able to stand for long periods.
    """

    result = check_bias(test_text)
    print("Bias Check Result:")
    print(f"  Approved: {result['approved']}")
    print(f"  Bias Score: {result['biasScore']}")
    print(f"  Total Flags: {result['totalFlags']}")
    print(f"  Categories: {result['categories']}")
    print(f"  Summary: {result['summary']}")
    print("\nFlagged Terms:")
    for flag in result['flaggedTerms']:
        print(f"  - '{flag['term']}' ({flag['category']}): suggest '{flag['suggestion']}'")

    print("\nInclusive Version:")
    print(get_inclusive_text(test_text))
