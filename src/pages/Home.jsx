import pages from "virtual:public-pages";
import ExperimentCard from "../components/ExperimentCard";
import { experiments } from "../experiments/list";

function Section({ heading, items }) {
  return (
    <section className="mb-12">
      <h2 className="text-gray-300 text-lg font-bold mb-4">{heading}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {items.map((item) => (
          <ExperimentCard key={item.link} {...item} />
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-4xl mx-auto px-6 py-16">
        <div className="mb-12">
          <p className="text-green-400 font-mono text-sm tracking-widest uppercase mb-3">
            diego92dlpt
          </p>
          <h1 className="text-4xl font-bold mb-4">Interactive Lab</h1>
          <p className="text-gray-400 text-lg">
            A collection of simulations, tools, and experiments.
          </p>
        </div>
        <Section heading="Simulations" items={experiments} />
        <Section heading="Stories and explorers" items={pages} />
      </div>
    </div>
  );
}
