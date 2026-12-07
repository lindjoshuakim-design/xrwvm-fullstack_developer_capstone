import os
from urllib.parse import quote, urlencode
from dotenv import load_dotenv
import requests

load_dotenv()

backend_url = os.getenv(
    'backend_url', default="http://localhost:3030"
).rstrip("/")
sentiment_analyzer_url = os.getenv(
    'sentiment_analyzer_url',
    default="http://localhost:5050/"
).rstrip("/")


def get_request(endpoint, **kwargs):
    clean_endpoint = endpoint if endpoint.startswith("/") else f"/{endpoint}"
    query_string = urlencode(kwargs) if kwargs else ""
    request_url = (
        f"{backend_url}{clean_endpoint}?{query_string}"
        if query_string
        else f"{backend_url}{clean_endpoint}"
    )

    print(f"GET from {request_url}")
    try:
        response = requests.get(request_url, timeout=10)
        response.raise_for_status()
        return response.json()
    except requests.RequestException as err:
        print(f"Network exception occurred: {err}")
        return None


def analyze_review_sentiments(text):
    request_url = sentiment_analyzer_url+"analyze/"+text
    try:
        # Call get method of requests library with URL and parameters
        response = requests.get(request_url)
        return response.json()
    except Exception as err:
        print(f"Unexpected {err=}, {type(err)=}")
        print("Network exception occurred")


def post_review(data_dict):
    request_url = f"{backend_url}/insert_review"
    print(f"POST to {request_url}")
    try:
        response = requests.post(request_url, json=data_dict, timeout=10)
        response.raise_for_status()
        return response.json()
    except requests.RequestException as err:
        print(f"Network exception occurred: {err}")
        return None
