import { useState } from "react";
import { useProfile } from "./useProfile";
import ProfileHeader from "./ProfileHeader";
import EditProfileForm from "./EditProfileForm";
import AliasCard from "./AliasCard";
import StreakSummary from "./StreakSummary";
import MoodHistory from "./MoodHistory";
import ActivityCard from "./ActivityCard";
import SettingsCard from "./SettingsCard";
import PrivacyCard from "./PrivacyCard";
import HelpCard from "./HelpCard";
import DangerZone from "./DangerZone";

export default function Profile({ streak, notes, setNotes }) {
  const { profile, updateProfile, updateSettings, changeAlias } = useProfile();
  const [editing, setEditing] = useState(false);

  const handleSave = (patch) => {
    updateProfile(patch);
    setEditing(false);
  };

  const handleClearNotes = () => {
    if (typeof setNotes === "function") {
      setNotes([]);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <header>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Profile</h1>
        <p className="mt-1 text-sm text-ink/75 sm:text-base">
          Your space, your pace. Manage your details, privacy, and preferences.
        </p>
      </header>

      <ProfileHeader
        profile={profile}
        isEditing={editing}
        onEdit={() => setEditing(!editing)}
      />

      {editing && (
        <EditProfileForm
          profile={profile}
          onSave={handleSave}
          onCancel={() => setEditing(false)}
        />
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <StreakSummary streak={streak} />
        <MoodHistory />
      </div>

      <AliasCard alias={profile.alias} onChangeAlias={changeAlias} />

      <ActivityCard notes={notes} />

      <SettingsCard settings={profile.settings} onChange={updateSettings} />

      <PrivacyCard onClearNotes={handleClearNotes} />

      <HelpCard />

      <DangerZone />
    </div>
  );
}
