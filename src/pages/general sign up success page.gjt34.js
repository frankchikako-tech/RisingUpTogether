import { signUpGeneral } from 'backend/supabase.web';
import wixLocation from 'wix-location';

$w.onReady(function () {

  // EMAIL SIGNUP
  $w("#signupButton").onClick(async () => {

    const firstName = $w("#firstNameInput").value;
    const lastName = $w("#lastNameInput").value;
    const email = $w("#emailInput").value;
    const password = $w("#passwordInput").value;

    try {
      const result = await signUpGeneral(
        firstName,
        lastName,
        email,
        password
      );

      //$w("#messageText").text = "Account created successfully!";

    } catch (err) {
      $w("#messageText").text = "Error";
    }

  });

  // GOOGLE LOGIN
  $w("#button6").onClick(() => {

    wixLocation.to(
      "https://emxxjsavslxfynewynil.supabase.co/auth/v1/authorize?provider=google&redirect_to=https://risinguptogether4.wixstudio.com/my-site/dashboard"
    );

  });

});