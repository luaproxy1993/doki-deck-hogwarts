export const onRequestGet = async (context: { env: { DEEPSEEK_API_KEY?: string } }) => {
  return new Response(
    JSON.stringify({
      ok: true,
      deepseekConfigured: Boolean(context.env?.DEEPSEEK_API_KEY),
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'no-store',
      },
    }
  );
};
