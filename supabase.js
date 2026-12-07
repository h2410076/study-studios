const SUPABASE_URL = "https://hnbvqnqcmhoanszlhxva.supabase.co";

const SUPABASE_ANON_KEY = "sb_publishable_5snON9Ham54UGRYDM65IUg_wU1UAeRw";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);

/*console.log("Supabase connected!", supabaseClient);*/