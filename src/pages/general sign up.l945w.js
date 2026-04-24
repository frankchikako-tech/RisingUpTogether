import { signUpHost } from 'backend/test.web';
import wixLocation from 'wix-location';

$w.onReady(function () {

  $w("#signupButton").onClick(async () => {

    const firstName = $w("#firstNameInput").value;
    const lastName = $w("#lastNameInput").value;
    const email = $w("#emailInput").value;
    const password = $w("#passwordInput").value;
    const confirmPassword = $w("#confirmPasswordInput").value;

    // Validate passwords
    if (password !== confirmPassword) {
      $w("#messageText").text = "Passwords do not match";
      return;
    }

    try {
      await signUpHost({
        first_name: firstName,
        last_name: lastName,
        email: email,
        password: password
      });

      $w("#messageText").text = "Account created successfully! Redirecting...";

      //Redirect to host dashboard
      wixLocation.to("/blank-19-1-1");

    } catch (err) {
      console.error(err);
      $w("#messageText").text = "Signup failed.";
    }

  });

  // GOOGLE LOGIN
  $w("#button6").onClick(() => {

    wixLocation.to(
      "https://emxxjsavslxfynewynil.supabase.co/auth/v1/authorize?provider=google&redirect_to=https://risinguptogether4.wixstudio.com/my-site/dashboard"
    );

  });

});