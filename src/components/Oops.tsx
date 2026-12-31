import { Component, type ReactNode } from 'react';

/** Gdy ekran się wywróci, zostaje wyjście zamiast pustej strony. Zmiana adresu (`at`) próbuje od nowa. */
export class Oops extends Component<{ at: string; children: ReactNode }, { bad: boolean }> {
  override state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  override componentDidUpdate(p: { at: string }) { if (this.state.bad && p.at !== this.props.at) this.setState({ bad: false }); }
  override render() {
    return this.state.bad ? <div className="relative z-10 mx-auto max-w-md space-y-4 rounded-2xl bg-panel p-5" role="alert"><h1 className="text-2xl">Ten ekran się nie otworzył</h1><p>Dziennik i ustawienia są bezpieczne. Wróć do gabinetu albo wczytaj stronę od nowa.</p><a className="btn btn-main w-full" href="#/">Wróć do gabinetu</a><button type="button" className="btn btn-quiet w-full" onClick={() => location.reload()}>Wczytaj od nowa</button></div> : this.props.children;
  }
}
