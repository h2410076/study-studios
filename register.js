const registerForm = document.getElementById("register-form");

registerForm.addEventListener("submit", async function(event){
    event.preventDefault();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirm-password").value;
    const message = document.getElementById("register-message");
    const button = registerForm.querySelector("button");

    if (password !== confirmPassword){
        message.textContent="Your passwords do not match!";
        return;
    }

    button.disabled = true;
    button.textContent = "Creating account...";
    message.textContent = "";

    try {
        const {data,error} = await supabaseClient.auth.signUp({
            email: email,
            password: password,
            options: {
                emailRedirectTo: window.location.origin + "/index.html"
            }
        });
        if (error){
            throw error;
        }
        message.textContent = "Account created! Please check your email for a verification link.";
        registerForm.reset();
    }
    catch (error) {
        console.error("Registration error: "+error);
        message.textContent = error.message || "Something went wrong. Please try again.";
    }
    finally {
        button.disabled=false;
        button.textContent="Create Account";
    }
});