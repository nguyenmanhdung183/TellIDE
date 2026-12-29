# TelIDE modifications to HarnessKit 1.18.2. Exclude all upstream web artwork.
from pathlib import Path
p=Path("crates/hk-cli/src/main.rs")
s=p.read_text()
a='let effective_token = resolve_serve_token(token, no_token);'
assert a in s
p.write_text(s.replace(a,'''let _ = (token, no_token);
        anyhow::ensure!(host == "127.0.0.1" && port == 0);
        let mut secret = String::new();
        std::io::stdin().read_line(&mut secret)?;
        anyhow::ensure!(secret.trim().len() == 64);
        let effective_token = Some(secret.trim().to_owned());'''))
p=Path("crates/hk-web/src/lib.rs")
s=p.read_text()
p.write_text(s[:s.index('    // When auth is enabled')] + '''    let listener = tokio::net::TcpListener::bind(addr).await?;
    println!("READY {}", listener.local_addr()?.port());
    std::thread::spawn(|| {
        let mut line = String::new();
        let _ = std::io::stdin().read_line(&mut line);
        std::process::exit(0);
    });
''' + s[s.index('    axum::serve(listener'):])
p=Path("crates/hk-web/src/handlers/extensions.rs")
s=p.read_text()
p.write_text(s[:s.index('    // Phase 3+4:')] + '    drop((state_bg, unlinked));\n' + s[s.index('    Ok(Json(count))'):])
