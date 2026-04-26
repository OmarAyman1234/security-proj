import Navbar from '../components/Navbar';

const Home = () => {
  return (
    <div>
      <Navbar />
      <div className="p-8">
        <h1 className="text-3xl font-bold">Welcome to Security Project</h1>
        <p className="mt-4 text-gray-600">Explore your authorized menus securely.</p>
      </div>
    </div>
  );
};

export default Home;
