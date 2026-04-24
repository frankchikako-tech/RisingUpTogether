import { signUpInstructor } from 'backend/test.web';

$w.onReady(function () {

  $w("#signupButton").onClick(async () => {

	//create a way to check the access code
	const accessCode = $w("#AccessCode").value;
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
      await signUpInstructor({
        first_name: firstName,
        last_name: lastName,
        email: email,
        password: password
		//accessCode: accessCode
      });

      $w("#messageText").text = "Account created successfully!";

    } catch (err) {
      console.error(err);
      $w("#messageText").text = "Signup failed.";
    }

  });

});