async function protectPage() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error || !data.session) {
        window.location.replace("index.html");
        return;
    }

    // User is authenticated!
    document.body.style.visibility = "visible";
}

protectPage();