"""Run ONCE on your own computer to give the pipeline upload + analytics access.

  pip install google-auth-oauthlib
  python get_token.py client_secret.json

A browser opens, you sign in with the Google account that owns the channel and
click Allow. It prints three values. Add them as environment variables in the
cloud environment settings (never paste them into a chat).
"""
import sys

from google_auth_oauthlib.flow import InstalledAppFlow

SCOPES = [
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/youtube.readonly",
    "https://www.googleapis.com/auth/yt-analytics.readonly",
]

flow = InstalledAppFlow.from_client_secrets_file(sys.argv[1] if len(sys.argv) > 1 else "client_secret.json", SCOPES)
creds = flow.run_local_server(port=0, prompt="consent", access_type="offline")
print("\nAdd these three environment variables:\n")
print(f"YT_CLIENT_ID={creds.client_id}")
print(f"YT_CLIENT_SECRET={creds.client_secret}")
print(f"YT_REFRESH_TOKEN={creds.refresh_token}")
