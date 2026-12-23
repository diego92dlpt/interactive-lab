export default function ExperimentCard({ title, description, tag, link, image }) {
  return (
    <a
      href={link}
      className="flex flex-col bg-gray-900 border border-gray-700 rounded-xl overflow-hidden hover:border-gray-400 transition-colors duration-200 no-underline"
    >
      <img
        src={image}
        alt=""
        width="1200"
        height="630"
        loading="lazy"
        className="w-full h-auto border-b border-gray-700"
      />
      <div className="p-6">
        {tag && (
          <span className="block mb-2 text-xs font-mono text-green-400 tracking-widest uppercase">
            {tag}
          </span>
        )}
        <h3 className="text-white text-xl font-bold mb-2">{title}</h3>
        <p className="text-gray-400 text-sm leading-relaxed">{description}</p>
      </div>
    </a>
  );
}
