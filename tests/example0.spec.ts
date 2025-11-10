import { test, expect } from '@playwright/test';
import { request } from 'http';
test.beforeAll('runs before all',async({})=>{
  console.log("This runs before all tests");
});
test.afterAll('runs after all',async({})=>{
  console.log("This runs after all tests");
});
test.beforeEach('runs before each test',async({})=>{
  console.log("This runs before each test");
});
test.afterEach('runs after each test',async({})=>{
  console.log("This runs after each test");
});



test('Get Test Tags', async ({ request }) => {
  const tagsResponse = await request.get('https://conduit-api.bondaracademy.com/api/tags');
  const tagsResponseJson = await tagsResponse.json();
  //console.log(tagsResponse);
  expect(tagsResponse.status()).toEqual(200);
  expect(tagsResponseJson.tags[0]).toEqual('Test');
  expect(tagsResponseJson.tags.length).toBeLessThanOrEqual(10);
  //console.log(tagsResponseJson);
});


test('Get All Articles', async ({ request }) => {
  const articlesResponse = await request.get('https://conduit-api.bondaracademy.com/api/articles?limit=10&offset=0');
  const articlesResponseJson = await articlesResponse.json();
  expect(articlesResponse.status()).toEqual(200);
  expect(articlesResponseJson.articles.length).toBeLessThanOrEqual(10);
  expect(articlesResponseJson.articlesCount).toEqual(10);
  //console.log(articlesResponseJson);
});

test('Create, Update And Delete Article', async ({ request }) => {
  const tokenResponse = await request.post('https://conduit-api.bondaracademy.com/api/users/login', {
    data: { 'user': { 'email': "praveen+qa1@test.com", 'password': "Test@1234" } }
  });
  const tokenResponseJSON = await tokenResponse.json();
  const authToken = 'Token ' + tokenResponseJSON.user.token;
  //create
  const newArticleResponse = await request.post('https://conduit-api.bondaracademy.com/api/articles/', {
    data: {
      "article": {
        "title": "Art of Playwright",
        "description": "Test playwright types  ",
        "body": "This is a test article for playwright typescript api test ",
        "tagList": [
          "praveen",
          "api"
        ]
      }
    }, headers: {
      Authorization: authToken
    }
  });

  const newArticleResponseJSON = await newArticleResponse.json();
  expect(newArticleResponse.status()).toEqual(201);
  //console.log(newArticleResponseJSON);
  expect(newArticleResponseJSON.article.title).toEqual('Art of Playwright');

  const articlesResponse = await request.get('https://conduit-api.bondaracademy.com/api/articles?limit=10&offset=0', {
    headers: {
      Authorization: authToken
    }
  });
  const articlesResponseJson = await articlesResponse.json();
  expect(articlesResponse.status()).toEqual(200);
  expect(articlesResponseJson.articles[0].title).toEqual('Art of Playwright');

  const slugid = await newArticleResponseJSON.article.slug;
  //update
  const updateArticleResponse = await request.put(`https://conduit-api.bondaracademy.com/api/articles/${slugid}`, {
    headers: {
      Authorization: authToken
    },
    data: {
      "article": {
        "title": "Art of Playwright updated",
        "description": "Test playwright typescript updated ",
        "body": "This is a test article for playwright typescript api test updated ",
        "tagList": [
          "praveen",
          "api"
        ]
      }
    }
  });
  const updateArticleResponseJSON = await updateArticleResponse.json();
  expect(updateArticleResponse.status()).toEqual(200);
  const newSlugId = await updateArticleResponseJSON.article.slug;


  //delete
  const deleteArticleResponse = await request.delete(`https://conduit-api.bondaracademy.com/api/articles/${newSlugId}`, {
    headers: {
      Authorization: authToken
    }
  });
  expect(deleteArticleResponse.status()).toEqual(204);

});