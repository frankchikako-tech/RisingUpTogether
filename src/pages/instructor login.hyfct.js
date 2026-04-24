import { loginHost } from 'backend/test.web';
import wixLocation from 'wix-location';

$w.onReady(function () {

  $w("#loginButton").onClick(async () => {

    const email = $w("#emailInput").value;
    const password = $w("#passwordInput").value;

    try {
      const result = await loginHost(email, password);

      //Store token in session
      //sessionStorage.setItem("access_token", result.access_token);

      //$w("#messageText").text = "Login successful! Redirecting...";

      //create a page for instructor after login
      //wixLocation.to("/blank-16");

    } catch (err) {
      console.error(err);
      //$w("#messageText").text = "Invalid email or password.";
    }

  });

});