Today's outcome: Move Aviation from in-memory arrays to MongoDB, and connect our existing frontend to persistent data. If the core migration works, create our first booking.

Work one step at a time. Test before moving on. No Redux or admin dashboard today.

1. Connect and organize (10 min)

- [ ] Install mongoose in server.
- [ ] Put MONGO_URI in .env (database name: aviation; never commit the URI).
- [ ] Load environment variables and connect before starting Express.
- [ ] Create and export User, Flight, Booking models in models/.

Checkpoint: Terminal says MongoDB connected.

2. Migrate signup (20 min)

Import User in server.js. Keep the current signup form and password hashing.

const existingUser = await User.findOne({ email });
// If found, return 409.
// Keep the existing bcrypt.hash() step.
await User.create({ name, email, password: hashedPass });

- [ ] Register a new user.
- [ ] Check Atlas → Data Explorer → aviation → users.
- [ ] Try registering the same email again; expect 409. Handle database errors, including duplicate-key errors.

3. Migrate login and profile (20 min)

- [ ] Replace the login array lookup with await User.findOne({ email }).
- [ ] Keep bcrypt.compare() and the existing JWT/cookie flow.
- [ ] Make verifyToken async; verify inside try/catch and fetch the user from MongoDB using the email from the verified token (or use the user's _id if updating token creation too).
- [ ] Return only public user fields; never return password hashes. Disable the old unrestricted /users route.

Checkpoint: Log in as the newly registered user, refresh Profile, then log out. Restart the server and confirm login still works.

4. Migrate flight data (25 min)

- [ ] Seed the existing fictional flights into the flights collection once. Match schema fields, converting departure/arrival to valid dates or keeping them as strings for now. Add seat counts.
- [ ] Change GET /api/flights to use await Flight.find().
- [ ] Change GET /api/flights/:id to use await Flight.findById(req.params.id) and handle invalid/missing IDs.
- [ ] Update the React FlightCard links, keys and saved-flight IDs to use MongoDB _id rather than the old id.

Checkpoint: The existing flight list and details page still work, now with data coming from Atlas.

5. First booking (35 min, if the previous checkpoints pass)

- [ ] Add a Book button on FlightDetails, visible to logged-in users.
- [ ] Open a small form to collect passenger name.
- [ ] Send the selected flight ID and passenger name to POST /api/bookings.
- [ ] Protect the route with verifyToken. Derive the user ID from req.user._id, not the client; fetch price from the flight.
- [ ] Create a booking referencing User and Flight. For the initial learning demo, use test records; before allowing actual seat reservations, implement atomic capacity checks and transactional booking writes to prevent overbooking.
- [ ] Add GET /api/mybookings using Booking.find({ user: req.user._id }).

Checkpoint: See the booking in Atlas, with both ObjectId references, and retrieve only the current user's bookings.

Wrap-up (10 min)

- [ ] Test registration, login, flight list and flight details end to end.
- [ ] Commit the working migration (without .env).

Minimum success today: Users and flights survive a server restart. Booking is a stretch goal. If a step fails, fix that step before adding anything new.