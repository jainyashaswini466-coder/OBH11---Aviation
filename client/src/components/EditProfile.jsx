import { useState } from "react";


const EditProfile = () => {
  const [message, setMessage] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

  async function handleEdit(e) {
    e.preventDefault();

    setMessage("Uploading…");

    try {
      const response = await fetch('http://localhost:5000/edit', {
        method: "POST",
        body: new FormData(e.currentTarget)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Upload failed.");
      }

      setAvatarUrl(new URL(data.avatarUrl, 'http://localhost:5000').href);
      setMessage("Profile photo updated.");
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <section className="panel">
      <span className="eyebrow">Edit Profile</span>
      <h1>Avatar</h1>

      {avatarUrl && <img src={avatarUrl} alt="Profile photo" width={120} />}

      <form onSubmit={handleEdit}>
        <label htmlFor="pic">Profile photo</label>
        <input id="pic" name="avatar" type="file" accept="image/*" required />

        <button className="button" type="submit">
          Update
        </button>
      </form>

      {message && <p role="status">{message}</p>}
    </section>
  );
};

export default EditProfile;