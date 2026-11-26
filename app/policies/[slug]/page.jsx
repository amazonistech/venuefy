import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import PublishedPolicy from "../../../components/PublishedPolicy";
export default async function Page({ params }) {
  const { slug } = await params;
  return (
    <>
      <Header />
      <main className="container py-5">
        <PublishedPolicy slug={slug} />
      </main>
      <Footer />
    </>
  );
}
