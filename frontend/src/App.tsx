import { ConfigProvider } from "antd";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { siteTheme } from "./constants/theme";
import { prefersReducedMotion } from "./utils/motion";
import AuthorPage from "./pages/author/author";
import MembersOnly from "./pages/component/MembersOnly";
import Login from "./pages/login/login";
import Register from "./pages/register/register";
import Dashboard from "./pages/dashboard/dashboard";
import BuyCoin from "./pages/payment_coin/payment_coin";
import CoinHistory from "./pages/coin_history/coin_history";
import TopUps from "./pages/topups/topups";
import Account from "./pages/account/account";
import Publish from "./pages/publish/publish";
import BookshelfFollowed from "./pages/bookshelf/bookshelf_followed";
import BookshelfBought from "./pages/bookshelf/bookshelf_bought";
import BookshelfHistory from "./pages/bookshelf/bookshelf_history";
import CartoonPage from "./pages/cartoon/cartoon";
import EpisodePage from "./pages/episodes/episodes";
import PublishSeries from "./pages/publish_series/publish_series";
import PublishEpisodes from "./pages/publish_episodes/publish_episodes";
import CommentPage from "./pages/comment/mainpage/comment";

function App() {
  return (
    <ConfigProvider
      theme={{
        ...siteTheme,
        token: { ...siteTheme.token, motion: !prefersReducedMotion() },
      }}
    >
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/Home" replace />} />
          <Route path="/Login" element={<Login />} />
          <Route path="/Register" element={<Register />} />
          <Route path="/Home" element={<Dashboard />} />
          <Route path="/author/:authorId" element={<AuthorPage />} />
          <Route path="/cartoon/:cartoonId" element={<CartoonPage />} />
          <Route
            path="/cartoon/:cartoonId/episode/:episodeId"
            element={<EpisodePage />}
          />
          <Route
            path="/cartoon/:cartoonId/episode/:episodeId/comments"
            element={<CommentPage />}
          />
          <Route element={<MembersOnly />}>
            <Route path="/Account" element={<Account />} />
            <Route path="/Buycoin" element={<BuyCoin />} />
            <Route path="/Coins" element={<CoinHistory />} />
            <Route path="/Topups" element={<TopUps />} />
            <Route path="/Bookshelf" element={<BookshelfFollowed />} />
            <Route path="/Bookshelf/Followed" element={<BookshelfFollowed />} />
            <Route path="/Bookshelf/History" element={<BookshelfHistory />} />
            <Route path="/Bookshelf/Bought" element={<BookshelfBought />} />
            <Route path="/Publish" element={<Publish />} />
            <Route path="/Publish_Series" element={<PublishSeries />} />
            <Route path="/Publish_Episodes" element={<PublishEpisodes />} />
          </Route>
          {/* Also the addresses from before cartoons had their own. */}
          <Route path="*" element={<Navigate to="/Home" replace />} />
        </Routes>
      </BrowserRouter>
    </ConfigProvider>
  );
}

export default App;
