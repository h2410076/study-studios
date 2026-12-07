document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("change-pw-form");
    const oldPasswordInput = document.getElementById("password-old");
    const newPasswordInput = document.getElementById("password");
    const confirmPasswordInput = document.getElementById("confirm-password");
    const message = document.getElementById("change-pw-message");

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const oldPassword = oldPasswordInput.value;
        const newPassword = newPasswordInput.value;
        const confirmPassword = confirmPasswordInput.value;

        message.textContent = "";
        message.style.color = "";

        if (newPassword !== confirmPassword) {
            message.textContent = "New passwords do not match!";
            message.style.color = "red";
            return;
        }

        if (newPassword.length < 8) {
            message.textContent = "Password must be at least 8 characters long.";
            message.style.color = "red";
            return;
        }

        if (newPassword === oldPassword) {
            message.textContent = "Your new password must be different!";
            message.style.color = "red";
            return;
        }

        const submitButton = form.querySelector("button[type='submit']");
        submitButton.disabled = true;
        submitButton.textContent = "Updating...";

        try {
            const { data: { user }, error: userError } =
                await supabaseClient.auth.getUser();

            if (userError || !user) {
                throw new Error("You are not signed in. Please log in again.");
            }

            //VERIFY OLD PASSWORD
            const { error: loginError } =
                await supabaseClient.auth.signInWithPassword({
                    email: user.email,
                    password: oldPassword
                });

            if (loginError) {
                throw new Error("Your current password is incorrect.");
            }

            const { error: updateError } =
                await supabaseClient.auth.updateUser({
                    password: newPassword
                });

            if (updateError) {
                throw updateError;
            }

            message.textContent = "Password changed successfully!";
            message.style.color = "green";

            oldPasswordInput.value = "";
            newPasswordInput.value = "";
            confirmPasswordInput.value = "";

            window.location.href = 'home.html';

        } catch (error) {
            message.textContent = error.message;
            message.style.color = "red";
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Change Password";
        }
    });
});