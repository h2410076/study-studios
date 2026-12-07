const signinForm = document.getElementById("signin-form");

signinForm.addEventListener("submit", async function(event){
    event.preventDefault();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const message = document.getElementById("signin-message");
    const button = signinForm.querySelector("button");

    button.disabled = true;
    button.textContent = "Signing in...";
    message.textContent = "";

    try{
        const {data,error} = await supabaseClient.auth.signInWithPassword({
            email: email,
            password: password
        })
        if (error){
            throw error;
        }
        message.textContent = "Welcome back! Redirecting...";
        window.location.replace("home.html");
    }
    catch(error){
       console.error("Sign in error:", error);

        message.textContent = "Invalid email or password. Please try again.";
        /* don't specify error message, to avoid revealing if a email is registered */
    }
    finally{
        button.disabled = false;
        button.textContent = "Sign In";
    }
})