
26Nov - Task
<!-- make an API request to render profile of logged in user -->
create a loggin token and store it on server(backend) and localStorage(frontend)



1. **Verify your UUID flow:** Correct token opens `/profile`; missing or changed token returns `401`.
2. **Switch to JWT:** Generate a JWT after login and verify it in middleware. Add an expiry, such as `1h`. You’ll no longer need `user.token` or the token lookup.
3. **Connect AuthContext:** Store the verified user in context so Navbar and other components reflect login status.
4. **Protect the frontend profile route:** Redirect unauthenticated users to `/login`. The backend middleware still enforces access.
5. **Handle refresh:** Read the stored token, call `/profile`, and restore the user in context. If verification fails, clear authentication.
6. **Add logout:** Remove the token from localStorage, clear the context user, and navigate to `/login`.





:

| Section                     | Time        |
| --------------------------- | ----------- |
| Cookies & Authentication    | 45 min      |
| File Uploads & Email        | 55 min      |
| React Advanced Patterns     | 70 min      |
| Practice, recap & questions | 10 min      |
| **Total**                   | **180 min** |


\# PART 1: Cookies & Authentication\
\
\## 1. Why do we need cookies?\
\
Until now, we have used \`localStorage\` to store authentication tokens after successful login.\
\
For example:\
\
\`\`\`js\
localStorage.setItem("token", response.data.token);\
\`\`\`\
\
Whenever the user accesses a protected API, the frontend reads this token and sends it through the Authorization header.\
\
But there is a security concern.\
\
\### Problem with localStorage: XSS\
\
XSS (Cross-Site Scripting) is an attack where malicious JavaScript gets executed inside our application.\
\
If an attacker manages to execute JavaScript on our website, they can potentially access localStorage.\
\
\`\`\`js\
const token = localStorage.getItem("token");\
\
// An attacker could send this token elsewhere.\
\`\`\`\
\
This means an authentication token stored in localStorage can be stolen through an XSS vulnerability.\
\
\*\*Can we store authentication information somewhere JavaScript cannot directly access?\*\*\
\
This is where cookies become useful.\
\
\## 2. What are cookies?\
\
Cookies are small pieces of data stored in the browser and associated with a website.\
\
Unlike localStorage, cookies can be configured with security-related attributes.\
\
Important cookie properties:\
\
\| Property | Purpose |\
\|---|---|\
\| httpOnly | Prevents JavaScript from reading the cookie |\
\| secure | Sends the cookie only over HTTPS |\
\| sameSite | Controls cross-site cookie sending |\
\| maxAge | Defines cookie lifetime |\
\
An important point:\
\
\*\*An httpOnly cookie cannot be accessed using \`document.cookie\`.\*\*\
\
The browser automatically attaches eligible cookies to HTTP requests.\
\
\## 3. Implementing cookie-based authentication\
\
\### Step 1: Install cookie-parser\
\
\`\`\`bash\
npm install cookie-parser\
\`\`\`\
\
\### Step 2: Configure Express\
\
\`\`\`js\
const express = require("express");\
const cookieParser = require("cookie-parser");\
\
const app = express();\
\
app.use(express.json());\
app.use(cookieParser());\
\`\`\`\
\
\`cookie-parser\` reads cookies sent by the browser and makes them available through \`req.cookies\`.\
\
\### Step 3: Store the token inside a cookie\
\
Previously, we returned the token in the response body.\
\
Now, after successful login, we will store it as a cookie.\
\
\`\`\`js\
app.post("/login", async (req, res) => {\
&#x20; // Validate user credentials\
&#x20; // Generate JWT token\
\
     const token = generateToken(user);\
\
     res.cookie("token", token, {\
     httpOnly: true,\
     secure: process.env.NODE_ENV === "production",\
     sameSite: "lax",\
     maxAge: 24 \* 60 \* 60 \* 1000\
     });\
\
&#x20; res.json({\
&#x20;   message: "Login successful"\
&#x20; });\
});\
\`\`\`\
\
Notice that we are no longer sending the token in the response body.\
\
The browser receives the Set-Cookie header and stores the cookie.\
\
\### Step 4: Read the cookie in authentication middleware\
\
Previously:\
\
\`\`\`js\
const token = req.headers.authorization?.split(" ")[1];\
\`\`\`\
\
Now:\
\
\`\`\`js\
const token = req.cookies.token;\
\
if (!token) {\
&#x20; return res.status(401).json({\
&#x20;   message: "Unauthorized"\
&#x20; });\
}\
\`\`\`\
\
We can now verify the token using our existing JWT verification logic.\
\
\`\`\`js\
const decoded = jwt.verify(token, process.env.JWT_SECRET);\
\
req.user = decoded;\
next();\
\`\`\`\
\
\### Step 5: Logout\
\
To log out, clear the cookie.\
\
\`\`\`js\
app.post("/logout", (req, res) => {\
&#x20; res.clearCookie("token", {\
&#x20;   httpOnly: true,\
&#x20;   secure: process.env.NODE_ENV === "production",\
&#x20;   sameSite: "lax"\
&#x20; });\
\
&#x20; res.json({\
&#x20;   message: "Logged out successfully"\
&#x20; });\
});\
\`\`\`\
\
The cookie options used while clearing should match the relevant options used when creating it.\
\
\## 4. Cookie vs localStorage\
\
\| Feature | localStorage | Cookies |\
\|---|---|---|\
\| Storage | Browser storage | Browser-managed |\
\| Expiry | Manual | Configurable |\
\| Automatically sent with requests | No | Yes, when eligible |\
\| JavaScript access | Yes | Yes, unless httpOnly |\
\| XSS token theft | Possible | httpOnly helps prevent direct token theft |\
\| CSRF protection | Not automatically needed for stored tokens | Requires appropriate protection |\
\
\*\*Remember:\*\* HttpOnly protects cookie confidentiality from JavaScript. It does not automatically prevent every XSS or CSRF attack.\
\
\## 5. Updating React to work with cookies\
\
Earlier, we manually attached the token:\
\
\`\`\`js\
const token = localStorage.getItem("token");\
\
axios.get("/api/profile", {\
&#x20; headers: {\
&#x20;   Authorization: \`Bearer ${token}\`\
&#x20; }\
});\
\`\`\`\
\
Now, the browser sends the cookie automatically.\
\
We need to enable credentials.\
\
\### Using Axios\
\
\`\`\`js\
axios.get("/api/profile", {\
&#x20; withCredentials: true\
});\
\`\`\`\
\
For a reusable Axios instance:\
\
\`\`\`js\
const api = axios.create({\
&#x20; baseURL: "http\://localhost:5000",\
&#x20; withCredentials: true\
});\
\`\`\`\
\
\### Using Fetch\
\
\`\`\`js\
fetch("http\://localhost:5000/api/profile", {\
&#x20; credentials: "include"\
});\
\`\`\`\
\
\## 6. CORS with credentials\
\
When frontend and backend run on different origins, we must configure CORS properly.\
\
Backend:\
\
\`\`\`js\
const cors = require("cors");\
\
app.use(cors({\
&#x20; origin: "http\://localhost:5173",\
&#x20; credentials: true\
}));\
\`\`\`\
\
Important:\
\
\- \`credentials: true\` allows credentialed cross-origin requests.\
\- The origin must be explicitly specified.\
\- \`origin: "\*"\` cannot be used with credentialed CORS requests.\
\- The frontend must also enable credentials.\
\
For cross-site cookies, \`SameSite=None\` generally requires \`Secure\`, which means HTTPS.\
\
\*\*Security note:\*\* Cookie-based authentication should also include appropriate CSRF protection, such as SameSite settings and CSRF tokens where required.\
\
\---\
\
\# PART 2: File Uploads & Email\
\
\## 1. Why do applications need file uploads?\
\
Think about a user registration application.\
\
We already collect:\
\- Name\
\- Email\
\- Password\
\
But what if users also want to upload a profile picture?\
\
The browser can send files to the backend, but Express does not process multipart file uploads by itself.\
\
We use a middleware called Multer.\
\
\## 2. Introduction to Multer\
\
Multer is Express middleware used to handle \`multipart/form-data\`.\
\
Install:\
\
\`\`\`bash\
npm install multer\
\`\`\`\
\
\### Step 1: Configure Multer\
\
\`\`\`js\
const multer = require("multer");\
\
const upload = multer({\
&#x20; dest: "uploads/"\
});\
\`\`\`\
\
The \`dest\` option specifies where uploaded files should be stored.\
\
\### Step 2: Create an upload route\
\
\`\`\`js\
app.post(\
&#x20; "/upload",\
&#x20; upload.single("profilePic"),\
&#x20; (req, res) => {\
&#x20;   console.log(req.file);\
\
&#x20;   res.json({\
&#x20;     message: "File uploaded successfully",\
&#x20;     file: req.file\
&#x20;   });\
&#x20; }\
);\
\`\`\`\
\
\`upload.single()\` handles one uploaded file.\
\
The field name sent by the frontend must match \`"profilePic"\`.\
\
Multer makes uploaded file information available through \`req.file\`.\
\
Some useful properties:\
\
\| Property | Meaning |\
\|---|---|\
\| originalname | Original filename |\
\| filename | Generated filename |\
\| mimetype | File MIME type |\
\| size | File size in bytes |\
\| path | Stored file location |\
\
\## 3. Uploading a profile picture from React\
\
We use \`FormData\` to send files.\
\
\`\`\`jsx\
const handleUpload = async (e) => {\
&#x20; const file = e.target.files[0];\
\
&#x20; const formData = new FormData();\
\
&#x20; formData.append("profilePic", file);\
\
&#x20; await axios.post(\
&#x20;   "/upload",\
&#x20;   formData\
&#x20; );\
};\
\`\`\`\
\
Input:\
\
\`\`\`jsx\
\<input\
&#x20; type="file"\
&#x20; accept="image/\*"\
&#x20; onChange={handleUpload}\
/>\
\`\`\`\
\
The browser automatically generates the multipart boundary. Do not manually set the multipart Content-Type header when using FormData with Axios.\
\
\## 4. File validation\
\
Should we allow users to upload any file?\
\
No. We should validate both file size and file type on the backend.\
\
\### File size validation\
\
\`\`\`js\
const upload = multer({\
&#x20; dest: "uploads/",\
&#x20; limits: {\
&#x20;   fileSize: 2 \* 1024 \* 1024\
&#x20; }\
});\
\`\`\`\
\
Maximum file size: 2 MB.\
\
\### File type validation\
\
\`\`\`js\
const upload = multer({\
&#x20; dest: "uploads/",\
\
&#x20; limits: {\
&#x20;   fileSize: 2 \* 1024 \* 1024\
&#x20; },\
\
&#x20; fileFilter: (req, file, cb) => {\
&#x20;   if (file.mimetype.startsWith("image/")) {\
&#x20;     cb(null, true);\
&#x20;   } else {\
&#x20;     cb(new Error("Only images are allowed"));\
&#x20;   }\
&#x20; }\
});\
\`\`\`\
\
\*\*Important:\*\* MIME type checks alone are not sufficient for production security. Real applications should also validate file signatures, generate safe filenames, and handle upload errors.\
\
\## 5. Storing image paths in MongoDB\
\
Should we store the actual image inside MongoDB?\
\
For a basic application, we generally store the image path or URL in MongoDB and keep the image file in file storage.\
\
Example user document:\
\
\`\`\`js\
{\
&#x20; name: "Rahul",\
&#x20; email: "rahul\@example.com",\
&#x20; profilePic: "uploads/image123.jpg"\
}\
\`\`\`\
\
Our database stores the reference, not the actual file.\
\
For production applications, we generally use object storage such as AWS S3 or Cloudinary rather than relying on a local uploads folder.\
\
Why?\
\
\- Better scalability\
\- Easier file delivery\
\- Storage independent of application servers\
\- Easier deployment across multiple instances\
\
\---\
\
\## 6. Introduction to Nodemailer\
\
Now imagine that a user successfully registers.\
\
Wouldn't it be useful to send a welcome email automatically?\
\
This is where Nodemailer comes in.\
\
Nodemailer is a Node.js library used to send emails through an email transport service.\
\
Install:\
\
\`\`\`bash\
npm install nodemailer\
\`\`\`\
\
\### Step 1: Configure the transporter\
\
\`\`\`js\
const nodemailer = require("nodemailer");\
\
const transporter = nodemailer.createTransport({\
&#x20; host: process.env.EMAIL_HOST,\
&#x20; port: 587,\
&#x20; secure: false,\
\
&#x20; auth: {\
&#x20;   user: process.env.EMAIL_USER,\
&#x20;   pass: process.env.EMAIL_PASS\
&#x20; }\
});\
\`\`\`\
\
The transporter contains the configuration required to connect to the email provider.\
\
Keep email credentials inside environment variables. Never hardcode passwords in source code.\
\
\### Step 2: Send an email\
\
\`\`\`js\
const sendWelcomeEmail = async (email, name) => {\
&#x20; await transporter.sendMail({\
&#x20;   from: process.env.EMAIL_USER,\
&#x20;   to: email,\
&#x20;   subject: "Welcome to our application!",\
\
&#x20;   html: \`\
&#x20;     \<h2>Welcome ${name}!\</h2>\
&#x20;     \<p>Your account has been created successfully.\</p>\
&#x20;   \`\
&#x20; });\
};\
\`\`\`\
\
Here:\
\- \`from\`: Sender email\
\- \`to\`: Receiver email\
\- \`subject\`: Email subject\
\- \`html\`: Email content\
\
\### Step 3: Send email after registration\
\
\`\`\`js\
app.post("/register", async (req, res) => {\
&#x20; // Validate user details\
&#x20; // Hash password\
&#x20; // Save user in MongoDB\
\
&#x20; await sendWelcomeEmail(user.email, user.name);\
\
&#x20; res.status(201).json({\
&#x20;   message: "Registration successful"\
&#x20; });\
});\
\`\`\`\
\
For production applications, email delivery should ideally happen asynchronously through a job queue. A temporary email-provider failure should not undo an otherwise successful registration.\
\
\## 7. Simple HTML email template\
\
\`\`\`js\
const emailTemplate = (name) => {\
&#x20; return \`\
&#x20;   \<div>\
&#x20;     \<h1>Welcome, ${name}!\</h1>\
\
&#x20;     \<p>Thank you for joining us.\</p>\
\
&#x20;     \<p>We are excited to have you onboard.\</p>\
\
&#x20;     \<button>Explore Application\</button>\
&#x20;   \</div>\
&#x20; \`;\
};\
\`\`\`\
\
We can reuse this template whenever a new user registers.\
\
\---\
\
\# PART 3: Remaining React Topics & Advanced Patterns\
\
\## 1. useReducer – Managing complex state\
\
Until now, we have mostly used \`useState\` for state management.\
\
But imagine a shopping cart.\
\
We need to:\
\- Add products\
\- Remove products\
\- Increase quantity\
\- Decrease quantity\
\- Clear the cart\
\
Managing several related state updates can become difficult.\
\
\`useReducer\` provides a structured way to manage such state.\
\
\### Syntax\
\
\`\`\`jsx\
const [state, dispatch] = useReducer(reducer, initialState);\
\`\`\`\
\
Three important things:\
\
\- \`state\`: Current state\
\- \`dispatch\`: Function used to send an action\
\- \`reducer\`: Function that decides how state changes\
\
\### Example: Shopping cart\
\
\`\`\`jsx\
import { useReducer } from "react";\
\
const initialState = {\
&#x20; cart: []\
};\
\
function cartReducer(state, action) {\
&#x20; switch (action.type) {\
\
&#x20;   case "ADD_ITEM":\
&#x20;     return {\
&#x20;       ...state,\
&#x20;       cart: [...state.cart, action.payload]\
&#x20;     };\
\
&#x20;   case "REMOVE_ITEM":\
&#x20;     return {\
&#x20;       ...state,\
&#x20;       cart: state.cart.filter(\
&#x20;         item => item.id !== action.payload\
&#x20;       )\
&#x20;     };\
\
&#x20;   case "CLEAR_CART":\
&#x20;     return {\
&#x20;       ...state,\
&#x20;       cart: []\
&#x20;     };\
\
&#x20;   default:\
&#x20;     return state;\
&#x20; }\
}\
\
function Cart() {\
&#x20; const [state, dispatch] = useReducer(\
&#x20;   cartReducer,\
&#x20;   initialState\
&#x20; );\
\
&#x20; const addItem = () => {\
&#x20;   dispatch({\
&#x20;     type: "ADD_ITEM",\
&#x20;     payload: {\
&#x20;       id: 1,\
&#x20;       name: "Laptop"\
&#x20;     }\
&#x20;   });\
&#x20; };\
\
&#x20; return (\
&#x20;   \<div>\
&#x20;     \<button onClick={addItem}>\
&#x20;       Add Laptop\
&#x20;     \</button>\
\
&#x20;     \<button\
&#x20;       onClick={() => dispatch({ type: "CLEAR_CART" })}\
&#x20;     \>\
&#x20;       Clear Cart\
&#x20;     \</button>\
\
&#x20;     {state.cart.map(item => (\
&#x20;       \<p key={item.id}>{item.name}\</p>\
&#x20;     ))}\
&#x20;   \</div>\
&#x20; );\
}\
\`\`\`\
\
\*\*Remember:\*\* Dispatching an action does not directly modify state. It tells the reducer what happened. The reducer returns the next state.\
\
\---\
\
\## 2. useMemo – Avoiding expensive calculations\
\
Consider a list containing thousands of products.\
\
We want to filter products based on a search term.\
\
\`\`\`jsx\
const filteredProducts = products.filter(product =>\
&#x20; product.name.toLowerCase().includes(search.toLowerCase())\
);\
\`\`\`\
\
This calculation runs whenever the component renders.\
\
If the calculation is expensive, unnecessary recalculations can affect performance.\
\
\`useMemo\` allows us to cache the result.\
\
\### Syntax\
\
\`\`\`jsx\
const result = useMemo(() => {\
&#x20; return expensiveCalculation();\
}, [dependencies]);\
\`\`\`\
\
\### Example\
\
\`\`\`jsx\
import { useMemo, useState } from "react";\
\
function ProductList({ products }) {\
&#x20; const [search, setSearch] = useState("");\
\
&#x20; const filteredProducts = useMemo(() => {\
&#x20;   console.log("Filtering products");\
\
&#x20;   return products.filter(product =>\
&#x20;     product.name.toLowerCase().includes(\
&#x20;       search.toLowerCase()\
&#x20;     )\
&#x20;   );\
&#x20; }, [products, search]);\
\
&#x20; return (\
&#x20;   <>\
&#x20;     \<input\
&#x20;       value={search}\
&#x20;       onChange={e => setSearch(e.target.value)}\
&#x20;     />\
\
&#x20;     {filteredProducts.map(product => (\
&#x20;       \<p key={product.id}>{product.name}\</p>\
&#x20;     ))}\
&#x20;   \</>\
&#x20; );\
}\
\`\`\`\
\
The filtering calculation runs again only when \`products\` or \`search\` changes.\
\
\*\*Use useMemo for expensive calculations, not every variable.\*\*\
\
\---\
\
\## 3. useCallback – Optimizing function references\
\
Consider a parent component passing a function to a child component.\
\
Whenever the parent renders, a new function reference is created.\
\
This can cause unnecessary child renders when the child uses \`React.memo\`.\
\
\`useCallback\` helps preserve a function reference between renders.\
\
\### Syntax\
\
\`\`\`jsx\
const functionName = useCallback(() => {\
&#x20; // Function logic\
}, [dependencies]);\
\`\`\`\
\
\### Example\
\
\`\`\`jsx\
import { useState, useCallback, memo } from "react";\
\
const Child = memo(function Child({ onClick }) {\
&#x20; console.log("Child rendered");\
\
&#x20; return (\
&#x20;   \<button onClick={onClick}>\
&#x20;     Click Me\
&#x20;   \</button>\
&#x20; );\
});\
\
function Parent() {\
&#x20; const [count, setCount] = useState(0);\
\
&#x20; const handleClick = useCallback(() => {\
&#x20;   console.log("Child button clicked");\
&#x20; }, []);\
\
&#x20; return (\
&#x20;   <>\
&#x20;     \<h2>{count}\</h2>\
\
&#x20;     \<button onClick={() => setCount(count + 1)}>\
&#x20;       Increase Count\
&#x20;     \</button>\
\
&#x20;     \<Child onClick={handleClick} />\
&#x20;   \</>\
&#x20; );\
}\
\`\`\`\
\
Without \`useCallback\`, the function reference changes on every parent render.\
\
With \`useCallback\`, React can reuse the same function reference while dependencies remain unchanged.\
\
\*\*Difference:\*\*\
\
\| Hook | What does it memoize? |\
\|---|---|\
\| useMemo | A calculated value |\
\| useCallback | A function reference |\
\
Neither hook automatically makes every component faster. Use them when there is a measurable performance benefit.\
\
\---\
\
\## 4. React.lazy and Suspense – Loading components when needed\
\
Imagine an application with these pages:\
\
\- Home\
\- Dashboard\
\- Profile\
\- Admin Panel\
\
Should the browser download the code for every page immediately?\
\
Not necessarily.\
\
We can load components only when they are required.\
\
This is called lazy loading.\
\
\### Step 1: Import lazy and Suspense\
\
\`\`\`jsx\
import { lazy, Suspense } from "react";\
\`\`\`\
\
\### Step 2: Lazy load a component\
\
\`\`\`jsx\
const Dashboard = lazy(() => import("./Dashboard"));\
const Profile = lazy(() => import("./Profile"));\
\`\`\`\
\
Instead of importing the components immediately, React loads them when they are first rendered.\
\
\### Step 3: Wrap components inside Suspense\
\
\`\`\`jsx\
function App() {\
&#x20; return (\
&#x20;   \<Suspense fallback={\<h2>Loading...\</h2>}>\
&#x20;     \<Dashboard />\
&#x20;   \</Suspense>\
&#x20; );\
}\
\`\`\`\
\
While the lazy component is loading, React displays the fallback UI.\
\
\*\*Benefits:\*\*\
\- Smaller initial JavaScript bundle\
\- Faster initial page loading\
\- Components loaded only when required\
\
\---\
\
\## 5. Code Splitting\
\
Code splitting means dividing application JavaScript into smaller bundles.\
\
Instead of downloading one large JavaScript bundle, the browser can download smaller chunks when needed.\
\
For example:\
\
\`\`\`jsx\
const Home = lazy(() => import("./pages/Home"));\
const Dashboard = lazy(() => import("./pages/Dashboard"));\
const Profile = lazy(() => import("./pages/Profile"));\
\`\`\`\
\
Each dynamically imported page can be built into a separate chunk.\
\
This is especially useful in large applications with multiple routes.\
\
\---\
\
\## 6. Error Boundaries\
\
What happens if a React component crashes because of an unexpected JavaScript error?\
\
Instead of allowing the entire application UI to fail, we can use Error Boundaries.\
\
Error Boundaries catch rendering errors in their child component tree and display fallback UI.\
\
\### Example\
\
\`\`\`jsx\
import React from "react";\
\
class ErrorBoundary extends React.Component {\
&#x20; constructor(props) {\
&#x20;   super(props);\
\
&#x20;   this.state = {\
&#x20;     hasError: false\
&#x20;   };\
&#x20; }\
\
&#x20; static getDerivedStateFromError(error) {\
&#x20;   return {\
&#x20;     hasError: true\
&#x20;   };\
&#x20; }\
\
&#x20; componentDidCatch(error, info) {\
&#x20;   console.error(error, info);\
&#x20; }\
\
&#x20; render() {\
&#x20;   if (this.state.hasError) {\
&#x20;     return \<h2>Something went wrong!\</h2>;\
&#x20;   }\
\
&#x20;   return this.props.children;\
&#x20; }\
}\
\`\`\`\
\
\### Using the Error Boundary\
\
\`\`\`jsx\
function App() {\
&#x20; return (\
&#x20;   \<ErrorBoundary>\
&#x20;     \<Dashboard />\
&#x20;   \</ErrorBoundary>\
&#x20; );\
}\
\`\`\`\
\
If a rendering error occurs inside Dashboard or its descendants, the fallback UI is displayed.\
\
\*\*Important:\*\* Error Boundaries do not catch errors from event handlers, ordinary asynchronous callbacks, or server-side rendering.\
\
\---\
\
\## 7. forwardRef – Brief Introduction\
\
Normally, a parent component cannot directly access a DOM element inside a child component using its own ref.\
\
\`forwardRef\` allows a child component to receive a ref from its parent and pass it to a DOM element.\
\
\### Example\
\
\`\`\`jsx\
import { forwardRef } from "react";\
\
const CustomInput = forwardRef((props, ref) => {\
&#x20; return (\
&#x20;   \<input\
&#x20;     ref={ref}\
&#x20;     {...props}\
&#x20;   />\
&#x20; );\
});\
\`\`\`\
\
\### Using it in the parent\
\
\`\`\`jsx\
import { useRef } from "react";\
\
function App() {\
&#x20; const inputRef = useRef(null);\
\
&#x20; const focusInput = () => {\
&#x20;   inputRef.current.focus();\
&#x20; };\
\
&#x20; return (\
&#x20;   <>\
&#x20;     \<CustomInput\
&#x20;       ref={inputRef}\
&#x20;       placeholder="Enter your name"\
&#x20;     />\
\
&#x20;     \<button onClick={focusInput}>\
&#x20;       Focus Input\
&#x20;     \</button>\
&#x20;   \</>\
&#x20; );\
}\
\`\`\`\
\
Now the parent can focus the input element inside the child component.\
\
\*\*Note:\*\* This is the traditional React 18 approach. React 19 allows function components to receive \`ref\` as a prop directly, so \`forwardRef\` is no longer necessary in many new React 19 components.\
\
\---\
\
\# FINAL RECAP\
\
By the end of this session, we should understand:\
\
\### Backend\
\- Why localStorage can expose authentication tokens to XSS.\
\- How cookies work and what httpOnly means.\
\- How to implement cookie-based JWT authentication.\
\- How CORS works with credentials.\
\- How Multer handles file uploads.\
\- How to validate uploaded files.\
\- How to send emails using Nodemailer.\
\
\### React\
\- When to use useReducer instead of useState.\
\- How useMemo caches calculated values.\
\- How useCallback preserves function references.\
\- How lazy loading and Suspense work.\
\- How code splitting improves initial loading.\
\- How Error Boundaries handle rendering errors.\
\- How forwardRef passes refs to child components.\
\
\*\*Final thought:\*\* These concepts are not isolated features. They help us build applications that are more secure, maintainable, scalable, and performant.\

### Suggested live-class execution

One important teaching recommendation: don't spend equal time on every topic.

| Priority | Topics                            | Teaching approach                |
| -------- | --------------------------------- | -------------------------------- |
| High     | Cookies, CORS, Multer, Nodemailer | Live implementation              |
| High     | useReducer, useMemo, useCallback  | Code + output demonstration      |
| Medium   | Lazy, Suspense, Code Splitting    | Short implementation             |
| Medium   | Error Boundaries                  | Demonstrate an intentional error |
| Low      | forwardRef                        | Concept + small example          |

**One practical tip:** Use your existing authentication project for the cookies section. Students will understand the transition from localStorage to cookies much better when they can see what changes in their existing login flow.