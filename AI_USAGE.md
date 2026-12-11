# AI usage

ChatGPT/Codex was used to scaffold the Expo Router structure, draft the typed API/data flow, and implement the initial auth, favourites, and offline-first screens and state.

One important correction was updating the suggested NASA APOD integration. An initial plan could have used NASA's old `/planetary/apod` endpoint; NASA's current documentation says that service was archived in December 2026. The implementation was changed to use the current APOD endpoint at `science.nasa.gov/wp-json/wp/v2/apod-basic/` and maps the current response shape.

I reviewed and adjusted the generated implementation by separating SecureStore credentials from AsyncStorage content, adding persisted snapshots for the offline requirement, and keeping API response types separate from the app's `DiscoveryItem` model. I will verify each file and be prepared to explain the code in the demo walkthrough.
