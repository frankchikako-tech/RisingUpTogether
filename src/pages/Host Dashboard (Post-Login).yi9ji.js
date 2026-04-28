// ============================================================
// FILE: host-dashboard page code
// ============================================================
import { session } from "wix-storage";
import wixLocation from "wix-location";
import {
  getHostData,
  getDashboardStats,
  getProgramsWithStats,
  getInstructors,
  upgradePlan
} from "backend/host";

// ─────────────────────────────────────────────
// PAGE LOAD — runs when the page opens
// ─────────────────────────────────────────────
$w.onReady(async function () {

  // 1. READ SESSION — check if user is logged in
  const userId      = session.getItem("userId");
  const accessToken = session.getItem("accessToken");
  const role        = session.getItem("role");

  // 2. GUARD — if not logged in or wrong role, redirect
  if (!userId || !accessToken) {
    return wixLocation.to("/login");
  }
  if (role !== "host") {
    return wixLocation.to("/unauthorized");
  }

  // 3. SHOW LOADING STATE while data fetches
  showLoadingState();

  try {
    // 4. FETCH HOST DATA from Supabase
    const host = await getHostData(userId, accessToken);

    if (!host) {
      // Host row doesn't exist — something went wrong at signup
      console.error("No host record found for userId:", userId);
      return wixLocation.to("/unauthorized");
    }

    // 5. POPULATE all dashboard sections
    populateWelcome(host);
    populatePlanSection(host);
    populateAccountSection(host);
    applyPlanGating(host.plan_type);

    // 6. FETCH STATS and programs/instructors in parallel
    const [stats, programs, instructors] = await Promise.all([
      getDashboardStats(host.id, accessToken),
      getProgramsWithStats(host.id, accessToken),
      getInstructors(host.id, accessToken)
    ]);

    // 7. POPULATE data sections
    populateStats(stats);
    populatePrograms(programs);
    populateInstructors(instructors, host);

    // 8. WIRE UP buttons
    setupUpgradeButton(userId, accessToken, host);

  } catch (err) {
    console.error("Dashboard load error:", err);
    showErrorState();
  }
});

// ─────────────────────────────────────────────
// SECTION 1: WELCOME
// ─────────────────────────────────────────────
function populateWelcome(host) {
  $w("#welcomeText").text = `Welcome, ${host.organization_name}`;

  // Format last login as a readable date
  const now = new Date();
  const formatted = now.toLocaleDateString("en-US", {
    weekday: "long", month: "long", day: "numeric"
  });
  $w("#lastLoginText").text = `Today is ${formatted}`;
}

// ─────────────────────────────────────────────
//  UPGRADE BANNER
// Shown for free users, hidden for paid
// ─────────────────────────────────────────────
function applyPlanGating(planType) {
  if (planType === "free") {
    // Show upgrade banner
    $w("#upgradeBanner").expand();
    // Hide premium features
    $w("#premiumSection").collapse();
    $w("#financialTools").collapse();
    $w("#licensingInfo").collapse();
  } else {
    // Hide banner — user is on paid plan
    $w("#upgradeBanner").collapse();
    // Show all premium features
    $w("#premiumSection").expand();
    $w("#financialTools").expand();
    $w("#licensingInfo").expand();
  }
}

// ─────────────────────────────────────────────
//  STATS BAR
// ─────────────────────────────────────────────
function populateStats(stats) {
  $w("#studentCount").text    = String(stats.students);
  $w("#instructorCount").text = String(stats.instructors);
  $w("#programCount").text    = String(stats.programs);
}

// ─────────────────────────────────────────────
// PROGRAMS REPEATER
// ─────────────────────────────────────────────
function populatePrograms(programs) {
  if (!programs || programs.length === 0) {
    // Show empty state message, hide repeater
    $w("#noProgramsText").show();
    $w("#programRepeater").hide();
    return;
  }

  $w("#noProgramsText").hide();
  $w("#programRepeater").show();

  // Set repeater data — each item maps to one program row
  $w("#programRepeater").data = programs.map(p => ({
    _id:         p.id,
    name:        p.name        || "Unnamed Program",
    description: p.description || "No description",
    status:      p.status      || "active",
    created:     p.created_at  ? new Date(p.created_at).toLocaleDateString() : ""
  }));

  // Wire up each repeater item's elements
  $w("#programRepeater").onItemReady(($item, itemData) => {
    $item("#programName").text        = itemData.name;
    $item("#programDescription").text = itemData.description;
    $item("#programStatus").text      = itemData.status;
    $item("#programDate").text        = itemData.created;
  });
}

// SECTION 5: INSTRUCTORS REPEATER
function populateInstructors(instructors, host) {
  if (!instructors || instructors.length === 0) {
    $w("#noInstructorsText").show();
    $w("#instructorRepeater").hide();
    return;
  }

  $w("#noInstructorsText").hide();
  $w("#instructorRepeater").show();

  $w("#instructorRepeater").data = instructors.map(i => ({
    _id:    i.id,
    name:   i.name  || "Unnamed Instructor",
    email:  i.email || "",
    status: i.status || "active"
  }));

  $w("#instructorRepeater").onItemReady(($item, itemData) => {
    $item("#instructorName").text   = itemData.name;
    $item("#instructorEmail").text  = itemData.email;
    $item("#instructorStatus").text = itemData.status;
  });

  // Show instructor limit from plan
  $w("#planLimits").text =
    `${instructors.length} of ${host.max_instructors} instructor licenses used`;
}

// ─────────────────────────────────────────────
// SECTION 7: PLAN DETAILS
// ─────────────────────────────────────────────
function populatePlanSection(host) {
  const planLabel = host.plan_type === "paid" ? "Paid Plan" : "Free Plan";
  $w("#planText").text   = `Current plan: ${planLabel}`;
  $w("#planLimits").text =
    `Up to ${host.max_students} students · ${host.max_instructors} instructor licenses`;
}

// ─────────────────────────────────────────────
// SECTION 8: ACCOUNT INFO
// ─────────────────────────────────────────────
function populateAccountSection(host) {
  $w("#orgName").text  = host.organization_name || "Your Organization";
  $w("#orgEmail").text = host.contact_email || "";
}

// ─────────────────────────────────────────────
// UPGRADE BUTTON HANDLER
// ─────────────────────────────────────────────
function setupUpgradeButton(userId, accessToken, host) {
  // Only wire up if user is on free plan
  if (host.plan_type !== "free") return;

  $w("#upgradeButton").onClick(async () => {
    $w("#upgradeButton").disable(); // prevent double-click
    $w("#upgradeButton").label = "Upgrading...";

    try {
      await upgradePlan(userId, accessToken);

      // Refresh the page so all gating logic re-runs with new plan
      wixLocation.to("/host-dashboard");

    } catch (err) {
      console.error("Upgrade failed:", err);
      $w("#upgradeButton").label = "Upgrade failed — try again";
      $w("#upgradeButton").enable();
    }
  });
}

// ─────────────────────────────────────────────
// LOADING STATE — shown while data fetches
// ─────────────────────────────────────────────
function showLoadingState() {
  $w("#welcomeText").text      = "Loading...";
  $w("#studentCount").text     = "—";
  $w("#instructorCount").text  = "—";
  $w("#programCount").text     = "—";
  $w("#planText").text         = "Loading plan...";
}

// ─────────────────────────────────────────────
// ERROR STATE — shown if any fetch fails
// ─────────────────────────────────────────────
function showErrorState() {
  $w("#welcomeText").text  = "Something went wrong";
  $w("#planText").text     = "Could not load dashboard. Please refresh the page.";
  $w("#studentCount").text = "—";
  $w("#instructorCount").text = "—";
  $w("#programCount").text    = "—";
}