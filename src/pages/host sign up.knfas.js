// host-sign-up page code
import { signUpHost } from 'backend/host'; // Talk to your backend file

$w.onReady(function () {
  $w("#submitButton").onClick(async () => {
    const data = {
      email: $w("#emailInput").value,
      // ... other fields
    };

    try {
      const result = await signUpHost(data); // The backend handles the secrets!
      console.log("Success!");
    } catch (err) {
      console.error("Signup failed", err);
    }
  });
});