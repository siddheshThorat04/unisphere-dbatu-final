import PostFeed from "../components/PostFeed";

const Events = () => (
  <PostFeed
    title="Events"
    noun="event"
    icon="🎉"
    listPath="/api/user/getEvents"
    listKey="events"
    titleField="Name"
    addPath="/api/user/addEvent"
    deletePath="/api/user/deleteEvent"
    verifyPath="/api/admin/verifyEvent"
    formTitle="Post new event"
    emptyText="No upcoming events. Planning something in your college? Share it."
  />
);

export default Events;
