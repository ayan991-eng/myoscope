from app.models import NutritionRequest

ACTIVITY_MULTIPLIERS = {
    "sedentary": 1.2,
    "light": 1.375,
    "moderate": 1.55,
    "active": 1.725,
    "athlete": 1.9,
}

GOAL_ADJUSTMENTS = {
    "cut": (-400, 2.2, "Modest deficit, high protein to preserve lean mass, carbs timed around training."),
    "bulk": (250, 1.8, "Small surplus with controlled weekly weight-gain rate."),
    "recomp": (-100, 2.2, "Near maintenance with high protein and progressive overload."),
    "strength": (150, 2.0, "Maintenance or slight surplus with higher carbs for training output."),
    "combat": (0, 2.1, "Performance-first fueling; competition weight cuts must be supervised by a coach."),
}


def calculate_nutrition(req: NutritionRequest) -> dict:
    # Mifflin-St Jeor Equation
    base = (10 * req.weight_kg) + (6.25 * req.height_cm) - (5 * req.age)
    bmr = round(base + 5 if req.sex == "male" else base - 161, 1)

    tdee = round(bmr * ACTIVITY_MULTIPLIERS[req.activity_level], 1)
    delta, protein_per_kg, rationale = GOAL_ADJUSTMENTS[req.goal]

    # Safety floor for calories
    min_floor = 1400.0 if req.sex == "male" else 1200.0
    target_calories = round(max(min_floor, tdee + delta), 0)

    # Protein-first macro split
    protein_g = round(req.weight_kg * protein_per_kg)
    fat_kcal = target_calories * 0.27
    fat_g = round(fat_kcal / 9)
    remaining_kcal = max(0.0, target_calories - (protein_g * 4) - (fat_g * 9))
    carbs_g = round(remaining_kcal / 4)

    return {
        "goal": req.goal,
        "bmr": bmr,
        "tdee": tdee,
        "goal_delta": delta,
        "target_calories": target_calories,
        "macros": {
            "protein_g": protein_g,
            "carbs_g": carbs_g,
            "fat_g": fat_g,
        },
        "rationale": rationale,
        "combat_notice": req.goal == "combat",
    }
