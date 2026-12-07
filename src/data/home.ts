// Contenido de la portada (igual en los dos idiomas).

// Fragmento Rust de la "terminal". Es HTML: los <span> dan el resaltado de sintaxis
// (clases kw, ty, fn-name y str, con estilo en HomeView).
export const rustCode = `<span class="kw">struct</span> <span class="ty">System</span> {
    architecture: <span class="ty">String</span>,
    complexity:   <span class="ty">Level</span>,
    status:       <span class="ty">State</span>,
}

<span class="kw">impl</span> <span class="ty">System</span> {
    <span class="kw">fn</span> <span class="fn-name">init</span>() -> <span class="ty">Self</span> {
        <span class="ty">System</span> {
            architecture: <span class="str">"Microservices"</span>.to_string(),
            complexity:   Level::<span class="ty">OversightRequired</span>,
            status:       State::<span class="ty">Operational</span>,
        }
    }
}`;
