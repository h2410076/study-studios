async function logout() {
    const confirmed = confirm("Are you sure you want to sign out?");
    if (!confirmed){return;}

    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        console.error("Logout error:", error);
        alert("Unable to sign out. Please try again.");
        return;
    }

    // Return to the sign-in page.
    window.location.replace("index.html");
}