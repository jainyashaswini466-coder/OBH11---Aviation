import { useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Profile() {
  const [message, setMessage] = useState("Checking token...");
  const [user, setUser] = useState(null);

  const navigate = useNavigate();
  const editDialog = useRef(null);
  const [uploadError, setUploadError] = useState("");

  async function handleAvatarUpload(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setUploadError("");

    try {
      const response = await fetch("http://localhost:5000/edit", {
        method: "POST",
        credentials: "include",
        body: new FormData(form),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error ?? data.message ?? "Upload failed.");
      }

      setUser((current) => ({ ...current, avatarUrl: data.avatarUrl }));
      form.reset();
      editDialog.current.close();
    } catch (error) {
      setUploadError(error.message);
    }
  }

  async function handleLogout() {
    const res = await fetch("http://localhost:5000/logout", {
      method: "GET",
      credentials: "include",
    });
    const response = await res.json();

    // if(!response.ok) return

    console.log("response", response);

    navigate("/login");
  }

  useEffect(() => {
    async function loadProfile() {
      // const token = localStorage.getItem("token");

      try {
        const response = await fetch("http://localhost:5000/profile", {
          method: "GET",
          credentials: "include",
          // headers: {
          //   Authorization: `Bearer ${token || ""}` //'Bearer #reh244@#@$2b4hbhx'
          //
        });

        const data = await response.json();

        setMessage(data.message);

        if (!response.ok) return;

        setUser(data.user);
      } catch {
        setMessage("Please Login to recieve your Profile");
      }
    }

    loadProfile();
  }, []);

  return (
    <section className="panel">
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h1>{user && <p>{user.name}</p>}</h1>
        {/* <button
          style={{ height: "30px" }}
          onClick={() => navigate("/editprofile")}
        >
          Edit Profile
        </button> */}
        {user && (
          <>
            {user.avatarUrl && (
              <img
                src={`http://localhost:5000${user.avatarUrl}`}
                alt="Profile photo"
                width={100}
              />
            )}

            <button
              type="button"
              onClick={() => editDialog.current.showModal()}
            >
              Edit profile
            </button>

            <dialog ref={editDialog} aria-labelledby="edit-profile-title">
              <h2 id="edit-profile-title">Edit profile</h2>

              <form onSubmit={handleAvatarUpload}>
                <label>
                  Profile photo
                  <input type="file" name="avatar" accept="image/*" required />
                </label>

                {uploadError && <p role="alert">{uploadError}</p>}

                <button type="submit">Save photo</button>
                <button
                  type="button"
                  onClick={() => editDialog.current.close()}
                >
                  Cancel
                </button>
              </form>
            </dialog>
          </>
        )}
      </div>
      {user?.hobbies?.map((hob) => (
        <h3 key={hob}>{hob}</h3>
      ))}

      <p>{message}</p>
      {user && <p>Email: {user.email}</p>}

      {user !== null ? (
        <button onClick={handleLogout}>Logout</button>
      ) : (
        <button
          onClick={() => {
            navigate("/login");
          }}
        >
          Login
        </button>
      )}
    </section>
  );
}
