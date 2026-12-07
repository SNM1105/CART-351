
import random

# Fixed category order also determines tie-breaking.
TYPES = [
    "observer",
    "explorer",
    "architect",
    "dreamer"
]

# Arbitrary answer-to-personality mappings.
ANSWER_SCORES = [
    {
        "A quiet forest": "observer",
        "A crowded city": "explorer",
        "An empty beach": "dreamer",
        "A familiar room": "architect"
    },
    {
        "Early morning": "architect",
        "Afternoon": "explorer",
        "Late evening": "observer",
        "After midnight": "dreamer"
    },
    {
        "Red": "explorer",
        "Blue": "observer",
        "Green": "architect",
        "Black": "dreamer"
    },
    {
        "Trust my instincts": "explorer",
        "Analyze every possibility": "architect",
        "Ask other people": "dreamer",
        "Avoid deciding": "observer"
    },
    {
        "An old photograph": "dreamer",
        "A mysterious key": "explorer",
        "A broken clock": "observer",
        "An empty notebook": "architect"
    }
]


def classify(answers, bias=None):

    scores = {
        personality: 0
        for personality in TYPES
    }

    for index, item in enumerate(answers):

        category = ANSWER_SCORES[index].get(
            item["answer"]
        )

        if category:
            scores[category] += 1

    original_type = max(scores, key=scores.get)

    # Preserve the original, unbiased scores.
    original_scores = scores.copy()

    # Apply population influence.
    if bias:
        for personality in TYPES:
            scores[personality] += bias.get(
                personality, 0
            )

    final_type = max(scores, key=scores.get)

    return {
        "personality": final_type,
        "original_personality": original_type,
        "original_scores": original_scores,
        "scores": scores,
        "confidence": round(
            random.uniform(85, 99), 1
        )
    }


def calculate_bias(collection):

    pipeline = [
        {
            "$group": {
                "_id": "$personality",
                "count": {"$sum": 1}
            }
        }
    ]

    results = list(
        collection.aggregate(pipeline)
    )

    counts = {
        personality: 0
        for personality in TYPES
    }

    for item in results:

        personality = item["_id"]

        if personality in counts:
            counts[personality] = item["count"]

    total = sum(counts.values())

    bias = {}

    for personality in TYPES:

        if total > 0:

            proportion = counts[personality] / total

            bias[personality] = round(
                proportion * 0.75, 2
            )

        else:
            bias[personality] = 0

    return {
        "counts": counts,
        "total": total,
        "bias": bias
    }
