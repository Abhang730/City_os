"""Direct API test script to get exact backend error on complaint submission."""
import requests

BASE = "http://127.0.0.1:8000"

# 1. Login to get a token
resp = requests.post(f"{BASE}/auth/login", json={"email": "test@test.com", "password": "password123"})
print("Login status:", resp.status_code)
data = resp.json()
print("Login response:", data)

if resp.status_code != 200:
    print("Login failed, cannot continue.")
    exit(1)

token = data.get("access_token")
headers = {"Authorization": f"Bearer {token}"}

# 2. Test getting my complaints
resp2 = requests.get(f"{BASE}/complaints/my", headers=headers)
print("\n/complaints/my status:", resp2.status_code)
print("/complaints/my response:", resp2.text[:500])

# 3. Test filing a complaint
form = {
    "description": "Test pothole complaint",
    "category": "Road",
    "latitude": "20.9374",
    "longitude": "77.7796",
}
resp3 = requests.post(f"{BASE}/complaints/report", data=form, headers=headers)
print("\n/complaints/report status:", resp3.status_code)
print("/complaints/report response:", resp3.text[:1000])
