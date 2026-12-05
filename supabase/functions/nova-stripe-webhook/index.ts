Deno.serve(async request => {
  if (request.method !== 'POST') return new Response(null, { status: 405 });
  const endpoint = new URL(request.url).searchParams.get('connection') ?? '';
  const signature = request.headers.get('Stripe-Signature') ?? '';
  if (!/^[a-f0-9-]{36}$/.test(endpoint) || !signature || !request.body) {
    return new Response(null, { status: 400 });
  }

  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
  const chunks: string[] = [];
  let bytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 262144) {
        await reader.cancel();
        return new Response(null, { status: 413 });
      }
      chunks.push(decoder.decode(value, { stream: true }));
    }
    chunks.push(decoder.decode());
  } catch {
    return new Response(null, { status: 400 });
  }

  const supabase = Deno.env.get('SUPABASE_URL');
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabase || !key) return new Response(null, { status: 503 });

  try {
    const result = await fetch(supabase + '/rest/v1/rpc/nova_stripe_event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: key, Authorization: 'Bearer ' + key },
      body: JSON.stringify({ p_endpoint: endpoint, p_raw: chunks.join(''), p_signature: signature }),
    });
    if (!result.ok) return new Response(null, { status: 503 });
    return new Response(null, { status: (await result.json()) === 200 ? 200 : 400 });
  } catch {
    return new Response(null, { status: 503 });
  }
});
