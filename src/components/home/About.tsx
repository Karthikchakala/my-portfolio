import Education from "./Education";

const STATEMENT =
  "I am a computer science undergraduate at IIIT Kurnool, working across backend systems, full-stack products and machine learning research.";

export default function About() {
  return (
    <section id="about" className="about" aria-labelledby="about-h">
      <div className="band about-top">
        <h2 id="about-h" className="over">About me</h2>
        {/* Each word darkens as it reaches the middle of the screen. */}
        <p className="statement">{STATEMENT.split(" ").map((w, i) => <span key={i}>{w} </span>)}</p>
        <div className="about-copy">
          <p>
            I started with web applications. Leading a team of four on a hospital system taught me to plan around roles,
            permissions and records shared by many people. Later projects took me further into infrastructure: storage,
            queues, identity and cloud networking.
          </p>
          <p>
            In research, I worked on predicting links between microRNAs and diseases with graph neural networks. Much of
            that work was evaluation: checking that results held for molecules the model had never seen. I test my software
            the same way, by looking for the conditions where it fails.
          </p>
        </div>
      </div>
      <Education />
    </section>
  );
}
