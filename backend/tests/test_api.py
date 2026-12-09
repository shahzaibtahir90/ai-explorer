import os
import tempfile

_db = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
os.environ["DATABASE_URL"] = f"sqlite:///{_db.name}"

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402
from app.seed import run as seed  # noqa: E402

client = TestClient(app)


def setup_module():
    with client:
        seed()


def register(email="s1@example.com", password="secret1"):
    r = client.post(
        "/api/auth/register",
        json={"full_name": "Ali Khan", "email": email, "password": password, "grade": 7},
    )
    return r


def auth_header(email="s1@example.com", password="secret1"):
    r = client.post("/api/auth/login", json={"email": email, "password": password})
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def test_register_and_duplicate_email():
    assert register().status_code == 201
    assert register().status_code == 409


def test_login_wrong_password_is_generic():
    r = client.post("/api/auth/login", json={"email": "s1@example.com", "password": "wrong"})
    assert r.status_code == 401
    assert r.json()["detail"] == "Email or password is wrong"


def test_protected_route_needs_token():
    assert client.get("/api/lessons").status_code == 401


def test_lessons_and_complete():
    h = auth_header()
    lessons = client.get("/api/lessons", headers=h).json()
    assert lessons and lessons[0]["completed"] is False
    lid = lessons[0]["id"]
    assert client.post(f"/api/lessons/{lid}/complete", headers=h).status_code == 201
    assert client.post(f"/api/lessons/{lid}/complete", headers=h).status_code == 201
    assert client.get("/api/lessons", headers=h).json()[0]["completed"] is True


def test_quiz_hides_answers_and_grades_on_server():
    h = auth_header()
    lesson_id = client.get("/api/lessons", headers=h).json()[0]["id"]
    quiz_id = 1
    quiz = client.get(f"/api/quizzes/{quiz_id}", headers=h).json()
    assert "correct_index" not in quiz["questions"][0]
    qid = quiz["questions"][0]["id"]

    wrong = client.post(f"/api/quizzes/{quiz_id}/attempts", headers=h, json={"answers": [{"question_id": qid, "chosen_index": 0}]}).json()
    assert wrong["score"] == 0 and wrong["results"][0]["explanation"]

    right = client.post(f"/api/quizzes/{quiz_id}/attempts", headers=h, json={"answers": [{"question_id": qid, "chosen_index": 1}]}).json()
    assert right["score"] == 1 and right["percent"] == 100 and right["results"][0]["explanation"] == ""
    assert lesson_id


def test_dashboard_figures():
    h = auth_header()
    d = client.get("/api/dashboard", headers=h).json()
    assert d["full_name"] == "Ali Khan"
    assert d["lessons_completed"] == 1
    assert d["average_quiz_score"] == 50  # attempts: 0% and 100%
    assert d["next_lesson_id"] is None


def test_quiz_list_has_best_score():
    h = auth_header()
    quizzes = client.get("/api/quizzes", headers=h).json()
    assert quizzes[0]["id"] == 1
    assert quizzes[0]["best_percent"] == 100


def test_activity_check_and_completion():
    h = auth_header()
    activities = client.get("/api/activities", headers=h).json()
    aid = activities[0]["id"]
    detail = client.get(f"/api/activities/{aid}", headers=h).json()
    assert "correct_group" not in str(detail)
    items = {i["text"]: i["id"] for i in detail["items"]}

    wrong = client.post(f"/api/activities/{aid}/check", headers=h, json={"placements": [
        {"item_id": items["Calculator"], "group": "Uses AI"}]}).json()
    assert wrong["all_correct"] is False
    assert any(r["item_id"] == items["Calculator"] and not r["correct"] and r["reason"] for r in wrong["results"])

    right = client.post(f"/api/activities/{aid}/check", headers=h, json={"placements": [
        {"item_id": items["Voice assistant"], "group": "Uses AI"},
        {"item_id": items["Face unlock"], "group": "Uses AI"},
        {"item_id": items["Video recommendations"], "group": "Uses AI"},
        {"item_id": items["Calculator"], "group": "Does not use AI"}]}).json()
    assert right["all_correct"] is True
    assert client.get(f"/api/activities/{aid}", headers=h).json()["completed"] is True


def test_careers_list():
    h = auth_header()
    careers = client.get("/api/careers", headers=h).json()
    assert [c["name"] for c in careers][0] == "ML Engineer"
    assert careers[0]["skills"] == ["maths", "coding", "patience"]


def test_dashboard_new_fields():
    h = auth_header()
    d = client.get("/api/dashboard", headers=h).json()
    assert d["activities_completed"] == 1
    assert d["activities_total"] == 1
    assert d["topic_progress"][0]["topic"] == "Basics"
    assert len(d["recent_attempts"]) >= 1
