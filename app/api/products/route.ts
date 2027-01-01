
import { BASE_URL } from "@/src/config/api";
import { NextResponse } from "next/server";
import axios from "axios";

const API_URL = `${BASE_URL}/products`;

const PRODUCTS_LIST_URL = `${BASE_URL}/products_list`;

const LOGIN_URL = `${BASE_URL}/login`;

const SIGNUP_URL = `${BASE_URL}/signup`;

// Get authentication token
function getAuthHeaders(request: Request) {
  const authorization = request.headers.get("Authorization");

  if (!authorization || !/^Bearer\s+\S+/i.test(authorization)) {
    return null;
  }

  return {
    Authorization: authorization,
    "Content-Type": "application/json",
  };
}

// GET: Fetch all products / Fetch product details
export async function GET(request: Request) {
  try {
    const headers = getAuthHeaders(request);

    if (!headers) {
      return NextResponse.json(
        { message: "Authentication token is missing" },
        { status: 401 }
      );
    }

    const id = new URL(request.url).searchParams.get("id");

    if (id) {
      const response = await axios.get(API_URL, {
        headers,
        params: {
          _id: id,
        },
      });

      return NextResponse.json(response.data);
    }

    const response = await axios.get(PRODUCTS_LIST_URL, {
      headers,
    });

    return NextResponse.json(response.data);

  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error("Get Products Error:", error.response?.data);

      return NextResponse.json(
        {
          message: "Unable to fetch products",
          details: error.response?.data,
        },
        { status: error.response?.status || 500 }
      );
    }

    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 }
    );
  }
}
// POST: Login / Create a new product
export async function POST_login(payload: {
  username: string;
  password: string;
}) {
  try {

    const response = await axios.post(LOGIN_URL, payload, {
    });
    console.log("response", response)

    return response;

  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error("POST API Error:", error.response?.data);

      return NextResponse.json(
        {
          message: error.response?.data?.message ||
            "Request failed",
          details: error.response?.data,
        },
        { status: error.response?.status || 500 }
      );
    }

    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 }
    );
  }
}
export async function POST_signup(reload: {
  username: string;
  password: string;
}) {
  try {

    const response = await axios.post(SIGNUP_URL, reload, {
    });
    console.log("response", response)

    return response;

  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error("POST API Error:", error.response?.data);

      return NextResponse.json(
        {
          message: error.response?.data?.message ||
            "Request failed",
          details: error.response?.data,
        },
        { status: error.response?.status || 500 }
      );
    }


  }
}
// POST: Create Product
export async function POST(request: Request) {
  try {

    const headers = getAuthHeaders(request);

    if (!headers) {
      return NextResponse.json(
        { message: "Authentication token is missing" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const response = await axios.post(API_URL, body, {
      headers,
    });

    console.log("response", response);

    return NextResponse.json(response.data, {
      status: response.status,
    });

  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error("POST API Error:", error.response?.data);

      return NextResponse.json(
        {
          message: error.response?.data?.message ||
            "Unable to create product",
          details: error.response?.data,
        },
        { status: error.response?.status || 500 }
      );
    }

    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 }
    );
  }
}

export async function POST_products(payload: any, headers: any) {
  const response = await axios.post(
    "/api/products",
    payload,
    { headers }
  );

  return response;
}
// GET: Prodcut Token
export async function GET_products() {
  try {
    const token = localStorage.getItem("authToken");
    const response = await axios.get(PRODUCTS_LIST_URL, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response;

  } catch (error) {
    return NextResponse.json(
      { message: "Unable to fetch products" },
      { status: 500 }
    );
  }
}


// PATCH: Update product details
export async function PATCH(request: Request) {
  try {
    const headers = getAuthHeaders(request);
    const id = new URL(request.url).searchParams.get("id");
    const body = await request.json();

    if (!headers || !id) {
      return NextResponse.json(
        { message: "Token or Product ID is missing" },
        { status: 400 }
      );
    }

    const response = await axios.patch(
      `${API_URL}/${id}`,
      body,
      { headers }
    );

    return NextResponse.json(response.data);

  } catch (error) {
    return NextResponse.json(
      { message: "Update failed" },
      { status: 500 }
    );
  }
}
export async function PATCH_products(id: string, payload: any, headers: any) {
  const response = await axios.patch(
    `/api/products?id=${id}`,
    payload,
    { headers }
  );

  return response;
}

// DELETE: Delete product
export async function DELETE(request: Request) {
  console.log("DELETE API ROUTE CALLED");
  try {
    const headers = getAuthHeaders(request);

    if (!headers) {
      return NextResponse.json(
        { message: "Authentication token is missing" },
        { status: 401 }
      );
    }

    const id = new URL(request.url).searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { message: "Product ID is missing" },
        { status: 400 }
      );
    }
    console.log("Backend URL:", API_URL);
    console.log("Product ID:", id);
    const response = await axios.delete(
      `${API_URL}/${id}`,
      {
        headers,
      }
    );

    return NextResponse.json(response.data, {
      status: response.status,
    });

  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error("Delete Status:", error.response?.status);
      console.error("Delete Details:", error.response?.data);
      console.error("Delete Product Error:", error.response?.data);

      return NextResponse.json(
        {
          message: "Unable to delete product",
          details: error.response?.data,
        },
        { status: error.response?.status || 500 }
      );
    }

    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 }
    );
  }
}
export async function DELETE_products(id: string, headers: any) {
  const response = await axios.delete(
    `/api/products?id=${id}`,
    { headers }
  );

  return response;
}
