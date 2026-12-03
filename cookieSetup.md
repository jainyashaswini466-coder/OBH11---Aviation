

<!-- step 1 -->

app.use(cors({
              origin:"http://localhost:5173",
              credentials: true
}))



<!-- step 2 -->

 <!-- async function handleLogin() {
    const response = await fetch("http://localhost:5000/login", {
      method: "POST",
      headers: {
        "Content-type": "application/json",
      }, -->
      credentials: 'include',

<!--  -->
    