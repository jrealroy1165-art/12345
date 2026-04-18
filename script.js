require.config({ paths: { 'vs': 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.36.1/min/vs' }});

const templates = {
    c: '#include <stdio.h>\n\nint main() {\n    printf("AKHIRNYA JALAN!\\n");\n    return 0;\n}',
    cpp: '#include <iostream>\n\nint main() {\n    std::cout << "Halo C++!" << std::endl;\n    return 0;\n}',
    python: 'print("Halo Python!")',
    java: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Halo Java!");\n    }\n}',
    javascript: 'console.log("Halo JavaScript!");'
};

require(['vs/editor/editor.main'], function() {
    window.editor = monaco.editor.create(document.getElementById('editor-container'), {
        value: templates.c,
        language: 'cpp',
        theme: 'vs-dark',
        automaticLayout: true,
        fontSize: 14,
        minimap: { enabled: false }
    });

    document.getElementById('lang-selector').addEventListener('change', function() {
        const lang = this.value;
        const model = window.editor.getModel();
        let editorMode = (lang === 'c' || lang === 'cpp') ? 'cpp' : lang;
        monaco.editor.setModelLanguage(model, editorMode);
        window.editor.setValue(templates[lang]);
    });
});

document.getElementById('run-btn').addEventListener('click', async () => {
    const outputArea = document.getElementById('output');
    const selectedLang = document.getElementById('lang-selector').value;
    const userCode = window.editor.getValue();
    
    outputArea.innerText = "> Menjalankan kode...";
    outputArea.style.color = "#00ff00";

    // --- PETA VERSI SPESIFIK (BIAR SERVER GAK BINGUNG) ---
    const versions = {
        c: "10.2.0",
        cpp: "10.2.0",
        python: "3.10.0",
        java: "15.0.2",
        javascript: "18.15.0"
    };

    const payload = {
        language: selectedLang,
        version: versions[selectedLang],
        files: [{ content: userCode }]
    };

    try {
        const response = await fetch('https://emkc.org/api/v2/piston/execute', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await response.json();
        
        if (data && data.run) {
            outputArea.innerText = data.run.output || data.run.stderr || "> Selesai.";
            if (data.run.stderr) outputArea.style.color = "#ff4444";
        } else {
            outputArea.innerText = "> Server Error: " + (data.message || "Coba lagi nanti.");
            outputArea.style.color = "#ff4444";
        }
    } catch (err) {
        outputArea.innerText = "> Error Koneksi. Pastikan kodingan sudah di-upload ke GitHub Pages!";
        outputArea.style.color = "#ff4444";
    }
});