"""Read-only live RLS regression checks.

Run with python3 src/test/security-access.integration.py. Provide credentials via
SECURITY_TEST_ACCOUNTS_JSON (admin first, plus non-admin accounts), expected case
IDs per user via SECURITY_EXPECTED_ACCESS_JSON, and the project's publishable
VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY environment settings.
No credentials or tokens are written or printed. No application rows are changed.
"""
import json
import os
import unittest
import urllib.error
import urllib.request


TABLES = ("case_participants", "properties", "blockchain_records", "signatures", "audit_trail")
URL = os.environ["VITE_SUPABASE_URL"]
KEY = os.environ["VITE_SUPABASE_PUBLISHABLE_KEY"]
ACCOUNTS = json.loads(os.environ["SECURITY_TEST_ACCOUNTS_JSON"])
EXPECTED = json.loads(os.environ["SECURITY_EXPECTED_ACCESS_JSON"])


def request(path, token=None, payload=None):
    headers = {"apikey": KEY, "Authorization": "Bearer " + (token or KEY)}
    data = None
    if payload is not None:
        headers["Content-Type"] = "application/json"
        data = json.dumps(payload).encode()
    req = urllib.request.Request(URL + path, data=data, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=30) as response:
            return json.load(response)
    except urllib.error.HTTPError as error:
        # Never expose authentication request bodies or tokens in test output.
        raise RuntimeError(f"Service request failed with status {error.code}") from None


def rows(table, token, fields="id,case_id"):
    return request(f"/rest/v1/{table}?select={fields}", token)


class CaseAccessTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.sessions = []
        for account in ACCOUNTS:
            session = request("/auth/v1/token?grant_type=password", payload={
                "email": account["email"], "password": account["password"]
            })
            cls.sessions.append((account["role"], session["user"]["id"], session["access_token"]))
        assert cls.sessions[0][0] == "admin", "First account must be the test administrator"
        admin_token = cls.sessions[0][2]
        cls.all_cases = rows("cases", admin_token, "id,notary_id")
        cls.baseline = {table: rows(table, admin_token) for table in TABLES}
        cls.all_profiles = rows("profiles", admin_token, "id,user_id")
        cls.all_participants = rows("case_participants", admin_token, "id,case_id,user_id")

    def test_case_visibility_matches_independent_expected_relationships(self):
        all_ids = {row["id"] for row in self.all_cases}
        self.assertGreater(len(all_ids), 0, "Needs populated test cases")
        for role, user_id, token in self.sessions:
            with self.subTest(role=role):
                expected = set(EXPECTED[user_id])
                actual = {row["id"] for row in rows("cases", token, "id")}
                self.assertEqual(actual, expected)
                if role != "admin":
                    self.assertTrue(all_ids - expected, "Needs an unrelated case for denial checks")

    def test_related_tables_hide_unrelated_rows_and_keep_allowed_rows(self):
        for role, user_id, token in self.sessions:
            allowed = set(EXPECTED[user_id])
            for table in TABLES:
                with self.subTest(role=role, table=table):
                    expected = {row["id"] for row in self.baseline[table] if row["case_id"] in allowed}
                    actual = {row["id"] for row in rows(table, token)}
                    self.assertEqual(actual, expected)

    def test_profile_visibility_follows_shared_cases(self):
        for role, user_id, token in self.sessions:
            with self.subTest(role=role):
                allowed = set(EXPECTED[user_id])
                peers = {user_id}
                peers.update(c["notary_id"] for c in self.all_cases if c["id"] in allowed)
                peers.update(p["user_id"] for p in self.all_participants if p["case_id"] in allowed and p["user_id"])
                expected = {p["id"] for p in self.all_profiles if role == "admin" or p["user_id"] in peers}
                actual = {p["id"] for p in rows("profiles", token, "id,user_id")}
                self.assertEqual(actual, expected)

    def test_anonymous_cannot_read_case_data(self):
        for table in ("cases", "profiles") + TABLES:
            with self.subTest(table=table):
                try:
                    result = rows(table, None, "id")
                except RuntimeError as error:
                    self.assertRegex(str(error), r"status (401|403)$")
                else:
                    self.assertEqual(result, [])


if __name__ == "__main__":
    unittest.main(verbosity=2)