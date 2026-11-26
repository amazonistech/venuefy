import ServiceBookingRequest from "../../../../components/ServiceBookingRequest";

export default async function Page({ params, searchParams }) {
  const query = await searchParams;
  return (
    <ServiceBookingRequest
      id={(await params).id}
      initialDate={query.date}
      initialGuests={query.guests}
    />
  );
}
