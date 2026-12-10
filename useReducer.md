### Saved Flights with `useReducer`

1. **Create `savedFlightsReducer(ids, action)`** above the `Flights` component. For a `toggle` action, remove `action.id` if it’s already saved, or add it if it’s missing. Return the resulting array.
2. **Switch to `useReducer` in `Flights.jsx`.** Import it from React and replace the saved IDs state with `const [savedIds, dispatch] = useReducer(savedFlightsReducer, [])`.
3. **Pass `ids={savedIds}` and `dispatch={dispatch}`** to each `FlightCard`. Update the card’s props to receive `dispatch` in place of `setIds`.
4. **Dispatch from the card.** Inside `handleSave(id)`, call `dispatch({ type: "toggle", id })`. The button label reads `ids.includes(flight.id)`, and the count reads `savedIds.length`.
5. **Separate fetching from saving.** Remove the `savedIds` debug log inside the fetch effect and change its dependency array to `[]`.
6. **Test it.** Click **Save** and check that the button changes to **Remove** and the count goes from `0` to `1`. Click **Remove** and check that it returns to `0` without another flight API request.