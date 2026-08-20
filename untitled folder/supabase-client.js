// supabase-client.js
// Shared Supabase client + auth helpers used by every CustomCompass page.
// Requires the Supabase JS SDK to be loaded first (already added to each
// page's <head>/<body> right before this script):
//   <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js"></script>

// ------------------------------------------------------------------
// 1. FILL THESE IN with your own Supabase project's values.
//    Project Settings → API in the Supabase dashboard.
//    The anon key is safe to expose in client-side code — it's the
//    public key, and Row Level Security (see README.md) is what
//    actually protects your data.
// ------------------------------------------------------------------
const SUPABASE_URL = "https://YOUR-PROJECT-REF.supabase.co";
const SUPABASE_ANON_KEY = "YOUR-SUPABASE-ANON-KEY";

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Returns { id, email, name } for the signed-in user, or null.
async function ccGetUser() {
  const { data: { user }, error } = await supabaseClient.auth.getUser();
  if (error || !user) return null;
  return {
    id: user.id,
    email: user.email,
    name: user.user_metadata?.full_name || (user.email ? user.email.split('@')[0] : 'Traveler'),
  };
}

async function ccSignIn({ email, password }) {
  const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
  return { data, error };
}

async function ccSignUp({ name, email, password }) {
  const { data, error } = await supabaseClient.auth.signUp({
    email,
    password,
    options: { data: { full_name: name } },
  });
  return { data, error };
}

async function ccSignOut() {
  await supabaseClient.auth.signOut();
  window.location.href = 'index.html';
}

// Swaps the nav "Sign In" button for "Sign Out (name)" when a session
// exists. Called at the bottom of every page.
async function ccUpdateNav() {
  const link = document.getElementById('nav-auth-link');
  if (!link) return;
  const user = await ccGetUser();
  if (user) {
    link.textContent = 'Sign Out';
    link.href = '#';
    link.onclick = (e) => { e.preventDefault(); ccSignOut(); };
  } else {
    link.textContent = 'Sign In';
    link.removeAttribute('onclick');
    link.href = 'login.html';
  }
}
