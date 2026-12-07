
from flask import Flask, render_template, request, jsonify
import json
import os
from datetime import datetime, timezone
from threading import Lock

from pymongo import MongoClient
from dotenv import load_dotenv
from bson import ObjectId

from algorithm import classify, calculate_bias, ANSWER_SCORES

app = Flask(__name__)

load_dotenv()

mongo_uri = os.getenv("MONGO_URI")

if not mongo_uri:
    raise RuntimeError("MONGO_URI is missing from .env")

client = MongoClient(
    mongo_uri,
    serverSelectionTimeoutMS=5000
)

db = client["you_exe"]
collection = db["submissions"]

try:
    client.admin.command("ping")
    print("Successfully connected to MongoDB!")
except Exception as error:
    print("MongoDB connection failed:", error)


DATA_FILE = os.path.join(app.root_path, "data.json")
data_lock = Lock()

@app.route("/")
def index():
    return render_template("index.html")


# Receive answers from JavaScript

@app.route("/submit", methods=["POST"])
def submit():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON"}), 400

    answers = data.get("answers")

    # Validate all five answers.
    if not isinstance(answers, list) or len(answers) != 5:
        return jsonify({"error": "Invalid answers"}), 400

    for index, item in enumerate(answers):

        if (
            not isinstance(item, dict)
            or not isinstance(item.get("question"), str)
            or not isinstance(item.get("answer"), str)
            or item["answer"] not in ANSWER_SCORES[index]
        ):
            return jsonify({
                "error": "Invalid answer"
            }), 400

    try:

        with data_lock:

            # Read the current population before inserting.
            population = calculate_bias(collection)

            # Generate a classification influenced by
            # previously collected submissions.
            result = classify(
                answers,
                population["bias"]
            )

            submission = {
                "timestamp": datetime.now(
                    timezone.utc
                ).isoformat(),

                "answers": answers,

                "personality": result["personality"],

                "original_personality":
                    result["original_personality"],

                "confidence": result["confidence"],

                "original_scores":
                    result["original_scores"],

                "scores": result["scores"],

                "population_bias": population["bias"],

                "population_size": population["total"],

                "algorithm_version": 2
            }

            # Save to MongoDB.
            mongo_result = collection.insert_one(
                submission.copy()
            )

            # Preserve the original JSON requirement.
            if os.path.exists(DATA_FILE):

                with open(
                    DATA_FILE, "r", encoding="utf-8"
                ) as file:

                    submissions = json.load(file)

            else:
                submissions = []

            submissions.append(submission)

            with open(
                DATA_FILE, "w", encoding="utf-8"
            ) as file:

                json.dump(submissions, file, indent=4)

        return jsonify({
            "message": "Submission saved successfully",
            "result": result,
            "bias": population["bias"],
            "population_size": population["total"],
            "mongodb_id": str(mongo_result.inserted_id)
        }), 201

    except Exception as error:

        print("Submission error:", error)

        return jsonify({
            "error": "Could not process submission"
        }), 500

@app.route("/data", methods=["GET"])
def get_data():
    with data_lock:
        if os.path.exists(DATA_FILE):
            with open(DATA_FILE, "r", encoding="utf-8") as file:
                submissions = json.load(file)
        else:
            submissions = []

    return jsonify(submissions)

@app.route("/query", methods=["GET"])
def query_submissions():

    personality = request.args.get("personality", "all")
    color = request.args.get("color", "all")

    query = {}

    # Filter by personality
    if personality != "all":
        query["personality"] = personality

    # Filter by favorite color
    if color != "all":
        query["answers"] = {
            "$elemMatch": {
                "question": "Which color are you most drawn to?",
                "answer": color
            }
        }

    try:
        results = list(
            collection.find(query, {"_id": 0})
        )

        return jsonify({
            "results": results,
            "total": len(results)
        })

    except Exception as error:
        print("Query error:", error)

        return jsonify({
            "error": "Database query failed"
        }), 500


@app.route("/algorithm-status", methods=["GET"])
def algorithm_status():

    try:

        population = calculate_bias(collection)

        return jsonify({
            "algorithm_version": 2,
            "population": population["counts"],
            "total": population["total"],
            "bias": population["bias"]
        })

    except Exception as error:

        print("Algorithm status error:", error)

        return jsonify({
            "error": "Could not retrieve algorithm status"
        }), 500

@app.route("/algorithm-history", methods=["GET"])
def algorithm_history():

    try:

        history = list(
            collection.find(
                {"population_bias": {"$exists": True}},
                {
                    "_id": 0,
                    "timestamp": 1,
                    "population_bias": 1,
                    "population_size": 1,
                    "personality": 1,
                    "original_personality": 1
                }
            ).sort("timestamp", 1)
        )

        return jsonify({
            "history": history,
            "total": len(history)
        })

    except Exception as error:

        print("History error:", error)

        return jsonify({
            "error": "Could not retrieve history"
        }), 500

if __name__ == "__main__":
    app.run(debug=True)
