import urllib.request
import urllib.error

try:
    r = urllib.request.urlopen("http://localhost:8000/api/dashboard/overview")
    print(r.read().decode())
except urllib.error.HTTPError as e:
    print(f"Status: {e.code}")
    print(e.read().decode())
