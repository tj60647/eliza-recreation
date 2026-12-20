import { paper } from "../lib/notes.mjs";

const followUp = "https://www.cs.mun.ca/~harold/Courses/Old/AI6001.W23/Assign/Wei67.pdf";
const report = "https://bitsavers.org/pdf/mit/lcs/progress_reports/DTIC_AD0648346_Project_MAC_Progress_Report_03_196507-196607.pdf#page=189";

export default function History() {
  return (
    <>
      <h3>Why play a therapist?</h3>
      <p>
        At MIT, Joseph Weizenbaum wanted to see how far a computer could carry a conversation.
        Tell a therapist about a boat trip and you might hear “Tell me about boats.”
        You might assume there’s a reason for asking. A program can ask without knowing what a boat is.
      </p>
      <p>
        In the opening example, select <strong>Why this reply?</strong> and try changing “nervous” to “happy”.
        Does the same question still sound attentive?
      </p>

      <h3>How did authors try out rules?</h3>
      <p>
        ELIZA read a script, a list of rules for a conversation. DOCTOR gave it the therapist’s role.
        Keeping those rules separate let authors try new ideas without rewriting the program.
        In <a href={paper} target="_blank" rel="noreferrer">his 1966 paper</a>, Weizenbaum
        suggested starting small. Authors could type <code>EDIT</code> to change a rule,
        save with <code>FILE</code> and try again when ELIZA printed <code>START</code>.
      </p>

      <h3>Who seemed to be listening?</h3>
      <p>
        <a href={`${followUp}#page=4`} target="_blank" rel="noreferrer">Weizenbaum recalled</a> that his
        secretary knew she was talking to a machine. After a few lines she asked him to leave the room.
        What would you want kept private, even in a conversation with a machine?
      </p>
      <p>
        At Massachusetts General Hospital, Quarton, McGuire and Lorch{" "}
        <a href={report} target="_blank" rel="noreferrer">tested a modified program and script</a>.
        They left open whether a person was typing back. After an hour, 15 of 24 participants
        thought so, five were unsure and four were sure it was a machine.
        Two raters separately judged whether the replies fit the conversation and made grammatical sense.
        They found that one reply in five failed at least one of those tests.
      </p>

      <h3>What else could a script do?</h3>
      <p>
        <a href={`${followUp}#page=5`} target="_blank" rel="noreferrer">Weizenbaum’s 1967 examples</a>{" "}
        show a later ELIZA asking whether to treat a ball as a circle or a sphere before calculating
        its area. Now the person could correct the program’s assumption.
        Edwin Taylor’s script asked students to explain how to synchronize distant clocks.
        This page runs only the earlier DOCTOR script.
      </p>
    </>
  );
}
