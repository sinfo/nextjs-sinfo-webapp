import { bypass, http, HttpResponse, JsonBodyType } from "msw";
import {
  MOCK_USER,
  MOCK_EVENT,
  MOCK_USER_QR_CODE,
  MOCK_SESSION_STATUS,
  MOCK_ACHIEVEMENTS,
  MOCK_OTHER_USER,
} from "./data";
import { tagCompany, tagSession, tagSpeaker } from "./tags";

const BACKEND_URL = process.env.CANNON_URL;

/**
 * Fetch the REAL Cannon response and transform it (used to overlay dev-only
 * tags on companies, speakers and sessions). Errors are returned untouched.
 */
async function passthrough<T>(
  request: Request,
  transform: (data: T) => JsonBodyType,
) {
  const response = await fetch(bypass(request));
  if (!response.ok) return response;
  return HttpResponse.json(transform((await response.json()) as T));
}

export const handlers = [
  // get latest sinfo event
  http.get(`${BACKEND_URL}/event/latest`, () => {
    return HttpResponse.json(MOCK_EVENT);
  }),
  // get cannon_token for the user
  http.post(`${BACKEND_URL}/auth/*`, () => {
    return HttpResponse.json({
      token: "some_cannon_token",
    });
  }),
  // get logged in user
  http.get(`${BACKEND_URL}/users/me`, () => {
    return HttpResponse.json(MOCK_USER);
  }),
  // update logged in user
  http.put(`${BACKEND_URL}/users/me`, () => {
    return new Response(null, { status: 200 });
  }),
  // get logged in user connections
  http.get(`${BACKEND_URL}/users/me/connections`, () => {
    return HttpResponse.json([]);
  }),
  // get user QR-Code
  http.get(`${BACKEND_URL}/users/qr-code`, () => {
    return HttpResponse.json({ data: MOCK_USER_QR_CODE });
  }),
  // get a specific user
  http.get(`${BACKEND_URL}/users/*`, () => {
    return HttpResponse.json(MOCK_OTHER_USER);
  }),
  // get a specific company connections
  http.get(`${BACKEND_URL}/company/*/connections`, () => {
    return HttpResponse.json([
      MOCK_OTHER_USER,
      MOCK_OTHER_USER,
      MOCK_OTHER_USER,
      MOCK_OTHER_USER,
      MOCK_OTHER_USER,
    ]);
  }),
  // get a specific company (real data + dev tags)
  http.get(`${BACKEND_URL}/company/*`, ({ request }) =>
    passthrough<Company>(request, tagCompany),
  ),
  // get all companies for the edition (real data + dev tags)
  http.get(`${BACKEND_URL}/company`, ({ request }) =>
    passthrough<Company[]>(request, (companies) => companies.map(tagCompany)),
  ),
  // sponsors: what CompanyService.getCompanies() lists on /companies and /home
  http.get(`${BACKEND_URL}/sponsor`, ({ request }) =>
    passthrough<Company[]>(request, (companies) => companies.map(tagCompany)),
  ),
  // partners: CompanyService.getPartners() (/cupons)
  http.get(`${BACKEND_URL}/partner`, ({ request }) =>
    passthrough<Company[]>(request, (companies) => companies.map(tagCompany)),
  ),
  // get a specific speaker (real data + dev tags)
  http.get(`${BACKEND_URL}/speaker/*`, ({ request }) =>
    passthrough<Speaker>(request, tagSpeaker),
  ),
  // get all speakers for the edition (real data + dev tags)
  http.get(`${BACKEND_URL}/speaker`, ({ request }) =>
    passthrough<{ speakers: Speaker[] }>(request, (data) => ({
      ...data,
      speakers: data.speakers.map(tagSpeaker),
    })),
  ),
  // session check-in
  http.post(`${BACKEND_URL}/session/*/check-in`, () => {
    return HttpResponse.json(MOCK_SESSION_STATUS);
  }),
  // get a specific session (real data + dev tags)
  http.get(`${BACKEND_URL}/session/*`, ({ request }) =>
    passthrough<SINFOSession>(request, tagSession),
  ),
  // get all sessions for the edition (real data + dev tags)
  http.get(`${BACKEND_URL}/session`, ({ request }) =>
    passthrough<SINFOSession[]>(request, (sessions) =>
      sessions.map(tagSession),
    ),
  ),
  // get all achievements for the edition
  http.get(`${BACKEND_URL}/achievements`, () => {
    return HttpResponse.json(MOCK_ACHIEVEMENTS);
  }),
];
