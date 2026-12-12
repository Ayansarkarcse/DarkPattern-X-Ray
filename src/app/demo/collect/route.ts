// A stand-in analytics endpoint for the demo stores. It records nothing.
export async function POST() {
  return new Response(null, { status: 204 });
}
