import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import BackButton from "../components/BackButton";

export default function ProfileSetup() {
  const navigate = useNavigate();
  const storedUser = typeof window !== "undefined" ? localStorage.getItem("user") : null;
  const parsedUser = storedUser ? (() => { try { return JSON.parse(storedUser); } catch { return null; } })() : null;
  const emailKey = parsedUser?.email || "guest";
  const profileKey = `userProfile:${emailKey}`;

  const [form, setForm] = useState({
    name: parsedUser?.name || "",
    email: parsedUser?.email || "",
    phone: "",
    weight: "",
    height: "",
    age: "",
    gender: "",
    activityLevel: "",
    goal: "",
    dietaryPref: "",
    allergies: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  const isComplete = useMemo(() => {
    return Boolean(form.phone && form.weight && form.height);
  }, [form.phone, form.weight, form.height]);

  useEffect(() => {
    if (!parsedUser?.email) {
      // No user logged in, redirect to login
      navigate("/login", { replace: true });
      return;
    }

    const saved = typeof window !== "undefined" ? localStorage.getItem(profileKey) : null;
    if (saved) {
      try {
        const data = JSON.parse(saved);
        setForm((prev) => ({ ...prev, ...data }));
        // Only redirect if profile is actually complete (has all required fields)
        if (data.phone && data.weight && data.height) {
          // Profile already complete, redirect to home
          navigate("/", { replace: true });
          return;
        }
      } catch (_) {
        // ignore parse errors
      }
    }
    // If profile is not complete, show the form (even if skipped before)
  }, [navigate, profileKey, parsedUser?.email]);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.phone || !form.weight || !form.height) {
      toast.error("Phone, weight, and height are required");
      return;
    }
    // Save profile data - having all required fields means it's complete
    localStorage.setItem(profileKey, JSON.stringify(form));
    toast.success("Profile saved successfully!");
    navigate("/", { replace: true });
  };

  const handleSkip = () => {
    // Just navigate to home, don't set any flags
    // User can come back to complete profile later
    navigate("/", { replace: true });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 pt-14 px-4 pb-12">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <BackButton />
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Complete Your Profile</h1>
              <p className="text-gray-600 text-sm">We pre-filled your name and email from your account.</p>
            </div>
          </div>
          <button
            onClick={handleSkip}
            className="px-4 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
          >
            Skip for now
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-4 mb-4">
          <div className="md:col-span-2 bg-white rounded-2xl shadow-md border border-gray-100 p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white ${isComplete ? "bg-green-600" : "bg-yellow-500"}`}>
                {isComplete ? "✔" : "!"}
              </div>
              <div>
                <p className="text-sm text-gray-600">Profile completeness</p>
                <p className="text-lg font-semibold text-gray-800">{isComplete ? "Ready to go" : "Almost there"}</p>
              </div>
            </div>
            <p className="text-sm text-gray-600">
              Add your basics so we can tailor meals and subscriptions for you. You can always edit this later.
            </p>
          </div>
          <div className="bg-gradient-to-br from-green-500 to-emerald-600 text-white rounded-2xl shadow-md p-5">
            <p className="text-sm uppercase tracking-wide opacity-80">Quick Tips</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li>• Keep your phone handy for delivery updates.</li>
              <li>• Weight/height help personalize nutrition.</li>
              <li>• List allergies to avoid surprises.</li>
            </ul>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold text-gray-700">Full Name</label>
                <input
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  className="mt-1 w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Email</label>
                <input
                  value={form.email}
                  disabled
                  className="mt-1 w-full border rounded-lg px-3 py-2 bg-gray-100 text-gray-600"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Phone Number</label>
                <input
                  value={form.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                  className="mt-1 w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
                  placeholder="e.g. 9876543210"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Weight (kg)</label>
                <input
                  value={form.weight}
                  onChange={(e) => updateField("weight", e.target.value)}
                  className="mt-1 w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
                  placeholder="e.g. 70"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Height (cm)</label>
                <input
                  value={form.height}
                  onChange={(e) => updateField("height", e.target.value)}
                  className="mt-1 w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
                  placeholder="e.g. 175"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Age</label>
                <input
                  value={form.age}
                  onChange={(e) => updateField("age", e.target.value)}
                  className="mt-1 w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
                  placeholder="e.g. 28"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Gender</label>
                <select
                  value={form.gender}
                  onChange={(e) => updateField("gender", e.target.value)}
                  className="mt-1 w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
                >
                  <option value="">Select</option>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="nonbinary">Non-binary</option>
                  <option value="prefer_not">Prefer not to say</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Activity Level</label>
                <select
                  value={form.activityLevel}
                  onChange={(e) => updateField("activityLevel", e.target.value)}
                  className="mt-1 w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
                >
                  <option value="">Select</option>
                  <option value="sedentary">Sedentary</option>
                  <option value="light">Lightly active</option>
                  <option value="moderate">Moderately active</option>
                  <option value="active">Active</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold text-gray-700">Primary Goal</label>
                <select
                  value={form.goal}
                  onChange={(e) => updateField("goal", e.target.value)}
                  className="mt-1 w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
                >
                  <option value="">Select</option>
                  <option value="weight_loss">Weight loss</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="muscle_gain">Muscle gain</option>
                  <option value="general_health">General health</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Dietary Preference</label>
                <select
                  value={form.dietaryPref}
                  onChange={(e) => updateField("dietaryPref", e.target.value)}
                  className="mt-1 w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
                >
                  <option value="">Select</option>
                  <option value="normal">Normal</option>
                  <option value="vegan">Vegan</option>
                  <option value="jain">Jain</option>
                  <option value="gluten_free">Gluten free</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700">Allergies / Restrictions</label>
              <textarea
                value={form.allergies}
                onChange={(e) => updateField("allergies", e.target.value)}
                className="mt-1 w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
                rows={2}
                placeholder="e.g. peanuts, dairy, gluten"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold text-gray-700">Address</label>
                <input
                  value={form.address}
                  onChange={(e) => updateField("address", e.target.value)}
                  className="mt-1 w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
                  placeholder="Street, apartment"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">City</label>
                <input
                  value={form.city}
                  onChange={(e) => updateField("city", e.target.value)}
                  className="mt-1 w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
                  placeholder="City"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">State</label>
                <input
                  value={form.state}
                  onChange={(e) => updateField("state", e.target.value)}
                  className="mt-1 w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
                  placeholder="State"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Pincode</label>
                <input
                  value={form.pincode}
                  onChange={(e) => updateField("pincode", e.target.value)}
                  className="mt-1 w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
                  placeholder="e.g. 400001"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:justify-end gap-3">
              <button
                type="button"
                onClick={handleSkip}
                className="px-6 py-3 bg-white border border-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 shadow-sm"
              >
                Skip for now
              </button>
              <button
                type="submit"
                className="px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 shadow-sm"
              >
                Save & Go Home
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

