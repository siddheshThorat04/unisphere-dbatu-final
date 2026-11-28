import PostFeed from "../components/PostFeed";

const News = () => (
  <PostFeed
    title="Latest News"
    noun="news"
    icon="📰"
    listPath="/api/user/getNews"
    listKey="news"
    titleField="title"
    addPath="/api/user/addNews"
    deletePath="/api/user/deleteNews"
    verifyPath="/api/admin/verifyNews"
    formTitle="Post latest happening"
    emptyText="What's happening in your college? Be the first to share it."
  />
);

export default News;
